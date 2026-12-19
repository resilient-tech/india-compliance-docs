#!/usr/bin/env node
// Write the week's docs searches that found nothing, from Algolia Analytics, as the body of a GitHub issue.
//
// Run: ALGOLIA_ANALYTICS_KEY=... node scripts/search_report.mjs report.md
// The key needs the analytics ACL. The last 7 full days are read, up to yesterday.

import { writeFileSync } from 'node:fs'

const appId = 'RFULW5EJJD'
const index = 'indiacompliance'
// Analytics answers only from the region the app's data lives in.
const hosts = ['analytics.algolia.com', 'analytics.de.algolia.com', 'analytics.us.algolia.com']

const out = process.argv[2]
const apiKey = process.env.ALGOLIA_ANALYTICS_KEY
if (!out) fail('Give the file to write the report to.')
if (!apiKey) fail('Set ALGOLIA_ANALYTICS_KEY to a key with the analytics ACL.')

const day = (offset) => new Date(Date.now() + offset * 86400000).toISOString().slice(0, 10)
const startDate = day(-7)
const endDate = day(-1)

async function analytics(path) {
    let last
    for (const host of hosts) {
        const response = await fetch(`https://${host}/2/${path}?index=${index}&startDate=${startDate}&endDate=${endDate}&limit=50`, {
            headers: { 'X-Algolia-Application-Id': appId, 'X-Algolia-API-Key': apiKey },
        })
        const answer = await response.json().catch(() => ({}))
        if (response.ok) return answer
        if ([401, 403].includes(response.status) && /acl/i.test(answer.message ?? '')) {
            fail(`The analytics key lacks the analytics ACL (Algolia says: ${answer.message}). Create a key with the analytics ACL in the Algolia dashboard and store it in the ALGOLIA_ANALYTICS_KEY secret.`)
        }
        last = `${host}: HTTP ${response.status} ${answer.message ?? ''}`
    }
    fail(`Algolia Analytics refused ${path} on every region: ${last}`)
}

const { searches = [] } = await analytics('searches/noResults')
const rate = await analytics('searches/noResultRate')

const shown = (date) => new Date(`${date}T00:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' })
// A query is reader input: keep it in a code span so it cannot mention anyone or break the table.
const cell = (query) => '`' + query.replace(/[`\r\n]/g, ' ').replace(/\|/g, '\\|').slice(0, 80) + '`'

const lines = [
    `Searches on docs.indiacompliance.app that found nothing, ${shown(startDate)} to ${shown(endDate)}.`,
    '',
    rate.count ? `${rate.noResultCount} of ${rate.count} searches found nothing (${(rate.rate * 100).toFixed(1)} percent).` : 'Algolia recorded no searches in these days.',
    '',
]
if (searches.length) {
    lines.push('| Search | Times |', '| --- | ---: |', ...searches.map(({ search, count }) => `| ${cell(search)} | ${count} |`), '')
    lines.push('For each one, add a synonym to `search/synonyms.json` (see `search/README.md`), or a page or heading that answers it.')
} else {
    lines.push('Every search found something.')
}
lines.push('', 'The Search report workflow rewrites this issue every Monday.')
writeFileSync(out, lines.join('\n') + '\n')
console.log(`${searches.length} distinct searches with no results, ${shown(startDate)} to ${shown(endDate)}.`)

function fail(message) {
    console.error(process.env.GITHUB_ACTIONS ? `::error::${message}` : message)
    process.exit(1)
}
