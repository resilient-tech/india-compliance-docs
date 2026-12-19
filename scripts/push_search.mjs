#!/usr/bin/env node
// Push the search setup in search/ to Algolia: index settings, synonyms (hand-kept and generated) and the crawler config.
// Synonyms replace every synonym on the index, so one removed from the repo is removed from Algolia too.
// The crawler config is sent, and the site recrawled, only when it differs from the live one.
//
// Check only, no network:  node scripts/push_search.mjs --check [built folder]
// Push:                     node scripts/push_search.mjs [built folder]   (default pages/.vitepress/dist)
// The push reads ALGOLIA_API_KEY (needs the settings and editSettings ACLs), CRAWLER_USER_ID and CRAWLER_API_KEY.

import { readdirSync, readFileSync } from 'node:fs'
import { buildSynonyms } from './build_synonyms.mjs'
import crawlerConfig, { indexName } from '../search/crawler.config.mjs'

const appId = 'RFULW5EJJD'
const crawlerId = '0bbea2ca-6c48-4aeb-ac5b-9d4f9b562135'
const crawlerApi = `https://crawler.algolia.com/api/1/crawlers/${crawlerId}`
const root = new URL('..', import.meta.url)

const args = process.argv.slice(2)
const checkOnly = args.includes('--check')
const site = args.find((arg) => !arg.startsWith('--')) ?? 'pages/.vitepress/dist'

const settings = JSON.parse(readFileSync(new URL('search/settings.json', root), 'utf8'))
const { hand, glossary, codes, all: synonyms } = await buildSynonyms(site)

const problems = validate()
if (problems.length) {
    console.log(problems.map((problem) => `- ${problem}`).join('\n'))
    fail(`search/ has ${problems.length} problem(s); fix them before merging.`)
}
console.log(`Settings: ${Object.keys(settings).length} keys. Synonyms: ${glossary.length} from the glossary, ${codes.length} from error codes, ${hand.length} hand-kept, ${synonyms.length} in all. Crawler: ${crawlerConfig.actions.length} actions.`)
if (checkOnly) process.exit(0)

await push()

function validate() {
    const problems = []
    const ids = new Set()
    const contents = new Map()
    for (const entry of synonyms) {
        const name = entry.objectID ?? JSON.stringify(entry)
        if (!/^[a-z0-9-]+$/.test(entry.objectID ?? '')) problems.push(`${name}: objectID must be lowercase letters, digits and hyphens`)
        if (ids.has(entry.objectID)) problems.push(`${name}: objectID used twice`)
        ids.add(entry.objectID)
        const terms = [...(entry.synonyms ?? []), ...(entry.input === undefined ? [] : [entry.input])]
        if (terms.some((term) => typeof term !== 'string' || !term.trim() || term !== term.toLowerCase().trim())) problems.push(`${name}: every word must be lowercase text with no spaces around it`)
        if (entry.type === 'synonym' && (entry.synonyms?.length ?? 0) < 2) problems.push(`${name}: a synonym lists at least two words`)
        else if (entry.type === 'onewaysynonym' && (!entry.input || !entry.synonyms?.length)) problems.push(`${name}: a one-way synonym has an input and at least one synonym`)
        else if (!['synonym', 'onewaysynonym'].includes(entry.type)) problems.push(`${name}: type must be synonym or onewaysynonym`)
        const content = JSON.stringify([entry.type, entry.input, [...(entry.synonyms ?? [])].sort()])
        if (contents.has(content)) problems.push(`${name}: same words as ${contents.get(content)}`)
        contents.set(content, name)
    }
    // A hand-kept paraphrase of an error message names its code; the code must still have a heading.
    const liveCodes = new Set(codes.map((entry) => entry.synonyms[0]))
    for (const entry of hand) {
        const code = /^syn-code-(\d+)-/.exec(entry.objectID ?? '')?.[1]
        if (code && !liveCodes.has(code)) problems.push(`${entry.objectID}: no error page has a heading for code ${code}`)
    }

    if (typeof settings !== 'object' || Array.isArray(settings) || !Object.keys(settings).length) problems.push('search/settings.json must be an object of index settings')

    for (const [i, action] of crawlerConfig.actions.entries()) {
        if (action.indexName !== indexName) problems.push(`crawler action ${i + 1}: indexName must be ${indexName}`)
        try {
            if (typeof new Function(`return (${action.recordExtractor.source})`)() !== 'function') throw new Error('not a function')
        } catch (error) {
            problems.push(`crawler action ${i + 1}: the recordExtractor does not compile: ${error.message}`)
        }
    }
    if ('apiKey' in crawlerConfig || 'appId' in crawlerConfig) problems.push('search/crawler.config.mjs must not hold appId or apiKey; the crawler keeps its own')
    // Anything shaped like an Algolia key in the repo files is a leak.
    for (const file of readdirSync(new URL('search/', root))) {
        if (/\b[0-9a-f]{32}\b/i.test(readFileSync(new URL(`search/${file}`, root), 'utf8'))) problems.push(`search/${file} holds a string shaped like an API key`)
    }
    return problems
}

async function push() {
    const apiKey = process.env.ALGOLIA_API_KEY
    const crawlerAuth = `${process.env.CRAWLER_USER_ID ?? ''}:${process.env.CRAWLER_API_KEY ?? ''}`
    if (!apiKey) fail('Set ALGOLIA_API_KEY to a key with the settings and editSettings ACLs.')
    if (crawlerAuth === ':') fail('Set CRAWLER_USER_ID and CRAWLER_API_KEY from the Algolia crawler settings.')

    const algolia = async (method, path, body, host = `${appId}.algolia.net`) => {
        const response = await fetch(`https://${host}${path}`, {
            method,
            headers: { 'X-Algolia-Application-Id': appId, 'X-Algolia-API-Key': apiKey, 'Content-Type': 'application/json' },
            body: body === undefined ? undefined : JSON.stringify(body),
        })
        const answer = await response.json().catch(() => ({}))
        if (!response.ok) fail(`Algolia ${method} ${path.split('?')[0].replace(apiKey, '<key>')}: HTTP ${response.status} ${answer.message ?? ''}`)
        return answer
    }
    const wait = async ({ taskID }) => {
        for (let i = 0; i < 60; i++) {
            if ((await algolia('GET', `/1/indexes/${indexName}/task/${taskID}`)).status === 'published') return
            await new Promise((resolve) => setTimeout(resolve, 2000))
        }
        fail(`Algolia task ${taskID} did not finish in 2 minutes.`)
    }

    const acl = (await algolia('GET', `/1/keys/${apiKey}`)).acl ?? []
    const missing = ['settings', 'editSettings'].filter((name) => !acl.includes(name))
    if (missing.length) fail(`ALGOLIA_API_KEY lacks the ${missing.join(' and ')} ACL. Create a key with search, settings and editSettings on the ${indexName} index in the Algolia dashboard and store it in the ALGOLIA_API_KEY secret.`)

    // Name what the replace removes, so a synonym lost by mistake shows in the log.
    const live = []
    for (let page = 0; ; page++) {
        const { hits } = await algolia('POST', `/1/indexes/${indexName}/synonyms/search`, { query: '', page, hitsPerPage: 1000 }, `${appId}-dsn.algolia.net`)
        live.push(...hits)
        if (hits.length < 1000) break
    }
    const kept = new Set(synonyms.map((entry) => entry.objectID))
    const removed = live.map((entry) => entry.objectID).filter((id) => !kept.has(id))
    console.log(removed.length ? `Removes ${removed.length} synonym(s) not in the repo: ${removed.join(', ')}` : 'Removes no synonym.')

    await wait(await algolia('PUT', `/1/indexes/${indexName}/settings?forwardToReplicas=true`, settings))
    console.log('Pushed the index settings.')
    await wait(await algolia('POST', `/1/indexes/${indexName}/synonyms/batch?replaceExistingSynonyms=true&forwardToReplicas=true`, synonyms))
    console.log(`Pushed ${synonyms.length} synonyms.`)

    const crawler = async (method, path, body) => {
        const response = await fetch(`${crawlerApi}${path}`, {
            method,
            headers: { Authorization: `Basic ${Buffer.from(crawlerAuth).toString('base64')}`, 'Content-Type': 'application/json' },
            body: body === undefined ? undefined : JSON.stringify(body),
        })
        const answer = await response.json().catch(() => ({}))
        if (!response.ok) fail(`Crawler ${method} ${path.split('?')[0] || '/'}: HTTP ${response.status} ${answer.error?.message ?? answer.message ?? ''}`)
        return answer
    }
    const liveConfig = (await crawler('GET', '?withConfig=true')).config ?? {}
    const changed = Object.keys(crawlerConfig).filter((key) => canonical(liveConfig[key]) !== canonical(crawlerConfig[key]))
    if (!changed.length) {
        console.log('The crawler config matches the live one.')
        return
    }
    const { taskId } = await crawler('PATCH', '/config', crawlerConfig)
    let pending = Boolean(taskId)
    for (let i = 0; pending && i < 60; i++) {
        pending = (await crawler('GET', `/tasks/${taskId}`)).pending
        if (pending) await new Promise((resolve) => setTimeout(resolve, 2000))
    }
    // A recrawl started before the config is saved would run the old one.
    if (pending) fail(`The crawler did not save the new config in 2 minutes (task ${taskId}); no recrawl started. Run Search push again.`)
    await crawler('POST', '/reindex')
    console.log(`Pushed the crawler config (changed: ${changed.join(', ')}) and started a recrawl.`)
}

// Key order does not count as a change; every character of a string does, extractor source included.
function canonical(value) {
    if (Array.isArray(value)) return `[${value.map(canonical).join(',')}]`
    if (value && typeof value === 'object') return `{${Object.keys(value).sort().map((key) => `${JSON.stringify(key)}:${canonical(value[key])}`).join(',')}}`
    return JSON.stringify(value ?? null)
}

function fail(message) {
    console.error(process.env.GITHUB_ACTIONS ? `::error::${message}` : message)
    process.exit(1)
}
