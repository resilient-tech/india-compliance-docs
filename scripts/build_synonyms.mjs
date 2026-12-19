#!/usr/bin/env node
// Build the full list of Algolia synonyms: the hand-kept ones in search/synonyms.json,
// plus ones made from the glossary and from the coded headings of the error pages.
//
// Run: node scripts/build_synonyms.mjs [built folder] [--out file]   (default pages/.vitepress/dist)
// It prints a count of each kind, and writes the list to --out when given.

import { readFileSync, writeFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { errorPages, headings, splitCode } from './error_headings.mjs'

const root = new URL('..', import.meta.url)
const read = (path) => JSON.parse(readFileSync(new URL(path, root), 'utf8'))
const words = (value) => value.toLowerCase().replace(/\s+/g, ' ').trim()

// "ITC (input tax credit)" gives itc ↔ input tax credit; a name without brackets gives nothing.
export function glossarySynonyms() {
    return Object.entries(read('pages/.vitepress/theme/glossary.json')).flatMap(([key, { name }]) => {
        const pair = /^([^()]+?)\s*\(([^()]+)\)$/.exec(name)
        return pair ? [{ objectID: `syn-${key}`, type: 'synonym', synonyms: [words(pair[1]), words(pair[2])] }] : []
    })
}

// "2150: Duplicate IRN" gives duplicate irn → 2150, so a search for the message also finds the heading by its code.
export async function errorCodeSynonyms(site) {
    const byCode = new Map()
    for (const path of errorPages) {
        for (const { title } of (await headings(site, path)).found) {
            const coded = splitCode(title)
            if (!coded) continue
            const input = words(coded.message)
            const seen = byCode.get(coded.code)
            if (seen && seen.input !== input) throw new Error(`Code ${coded.code} has two messages: "${seen.input}" and "${input}". Give one of them its own code or merge the entries.`)
            byCode.set(coded.code, { objectID: `syn-code-${coded.code}`, type: 'onewaysynonym', input, synonyms: [coded.code] })
        }
    }
    return [...byCode.values()]
}

// A hand-kept entry with the objectID of a generated one adds its words to it; any other is kept as it is.
export function merge(generated, hand) {
    const byId = new Map(generated.map((entry) => [entry.objectID, { ...entry, synonyms: [...entry.synonyms] }]))
    const added = []
    for (const entry of hand) {
        const base = byId.get(entry.objectID)
        if (!base) {
            added.push(entry)
            continue
        }
        if (base.type !== entry.type) throw new Error(`${entry.objectID}: the hand-kept entry is ${entry.type} but the generated one is ${base.type}`)
        base.synonyms = [...new Set([...base.synonyms, ...entry.synonyms.map(words)])]
    }
    return [...byId.values(), ...added]
}

export async function buildSynonyms(site) {
    const hand = read('search/synonyms.json')
    const glossary = glossarySynonyms()
    const codes = await errorCodeSynonyms(site)
    return { hand, glossary, codes, all: merge([...glossary, ...codes], hand) }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
    const args = process.argv.slice(2)
    const out = args.includes('--out') ? args[args.indexOf('--out') + 1] : null
    const site = args.find((arg, i) => !arg.startsWith('--') && args[i - 1] !== '--out') ?? 'pages/.vitepress/dist'
    const { hand, glossary, codes, all } = await buildSynonyms(site)
    const merged = hand.filter((entry) => glossary.some((made) => made.objectID === entry.objectID)).length
    console.log(`${glossary.length} from the glossary, ${codes.length} from error codes, ${hand.length} hand-kept (${merged} of them add words to a glossary entry): ${all.length} synonyms.`)
    if (out) writeFileSync(out, JSON.stringify(all, null, 4) + '\n')
}
