// Add a stub What's new entry for each India Compliance release day newer than the app entries, and print the tags added.
// Usage: whats_new_draft.mjs <releases.json> [tag to skip ...]. releases.json is the GitHub API list of releases.
import fs from 'node:fs'
import { pathToFileURL } from 'node:url'

const DATA = 'pages/.vitepress/whats-new.mjs'
const RELEASES = 'https://github.com/resilient-tech/india-compliance/releases/tag'

const [releasesFile, ...skip] = process.argv.slice(2)
if (!releasesFile) {
    console.error('Usage: whats_new_draft.mjs <releases.json> [tag to skip ...]')
    process.exit(2)
}

const { default: entries } = await import(pathToFileURL(DATA).href)
const parse = (version) => version.split('.').map(Number)
const newer = (a, b) => {
    const [x, y] = [parse(a), parse(b)]
    for (let i = 0; i < 3; i++) if (x[i] !== y[i]) return x[i] > y[i]
    return false
}
// Release days are Indian days, as the entries' dates are.
const indianDay = (iso) => new Date(new Date(iso).getTime() + 330 * 60_000).toISOString().slice(0, 10)

// The newest version that an app entry names, per major version; a major with none counts from the newest app entry's date.
const covered = new Map()
let newestDay = ''
for (const entry of entries.filter((e) => e.kind === 'app')) {
    if (entry.date > newestDay) newestDay = entry.date
    for (const version of String(entry.release ?? '').match(/\d+\.\d+\.\d+/g) ?? []) {
        const major = version.split('.')[0]
        if (!covered.has(major) || newer(version, covered.get(major))) covered.set(major, version)
    }
}

const releases = JSON.parse(fs.readFileSync(releasesFile, 'utf8'))
    .filter((r) => !r.draft && !r.prerelease && /^v\d+\.\d+\.\d+$/.test(r.tag_name) && !skip.includes(r.tag_name))
    .map((r) => ({ tag: r.tag_name, version: r.tag_name.slice(1), day: indianDay(r.published_at) }))
    .filter((r) => {
        const known = covered.get(r.version.split('.')[0])
        return known ? newer(r.version, known) : r.day > newestDay
    })

const days = new Map()
for (const release of releases) days.set(release.day, [...(days.get(release.day) ?? []), release])
const stubs = [...days.keys()]
    .sort()
    .reverse()
    .map((day) => {
        const group = days.get(day).sort((a, b) => Number(a.version.split('.')[0]) - Number(b.version.split('.')[0]))
        const notes = group.map((r) => `        // ${RELEASES}/${r.tag}`)
        return [
            '    {',
            "        // TODO: read the release notes below. Keep only changes a user sees, and leave out fixes and internal work.",
            '        // Write one entry per change, with a link to its docs page; delete this entry if the release has none.',
            ...notes,
            `        date: '${day}',`,
            "        kind: 'app',",
            "        title: 'TODO',",
            "        summary: 'TODO',",
            `        release: '${group.map((r) => r.version).join(' and ')}',`,
            '    },',
        ].join('\n')
    })

if (stubs.length) {
    const source = fs.readFileSync(DATA, 'utf8')
    const start = 'export default [\n'
    if (!source.includes(start)) throw new Error(`${DATA} no longer starts its list with "${start.trim()}"`)
    fs.writeFileSync(DATA, source.replace(start, start + stubs.join('\n') + '\n'))
}
console.log(releases.map((r) => r.tag).join(' '))
