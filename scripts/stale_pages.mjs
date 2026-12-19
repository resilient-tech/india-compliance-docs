// List docs pages unchanged for 6 months and blog posts not updated for 12 months, as a Markdown checklist.
// Usage: stale_pages.mjs <report.md>. Needs the full git history. Exits 0 either way; the report is empty when nothing is due.
import fs from 'node:fs'
import path from 'node:path'
import matter from 'gray-matter'
import { gitDates } from '../pages/.vitepress/git-dates.mjs'

const [reportFile] = process.argv.slice(2)
if (!reportFile) {
    console.error('Usage: stale_pages.mjs <report.md>')
    process.exit(2)
}

const SITE = 'https://docs.indiacompliance.app'
const REPO = 'https://github.com/resilient-tech/india-compliance-web/blob/main'
// Pages for writers, kept out of the published site in config.mjs.
const WRITER_PAGES = new Set(['pages/docs/blocks.md', 'pages/docs/glossary.md'])

function monthsAgo(months) {
    const date = new Date()
    date.setUTCMonth(date.getUTCMonth() - months)
    return date
}

function markdown(dir) {
    return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
        const file = path.join(dir, entry.name)
        if (entry.isDirectory()) return markdown(file)
        return entry.name.endsWith('.md') && !entry.name.startsWith('[') ? [file] : []
    })
}

const day = (date) => date.toISOString().slice(0, 10)
const url = (file) => '/' + file.replace(/^pages\//, '').replace(/\.md$/, '')

const docsBefore = monthsAgo(6)
const docs = markdown('pages/docs')
    .filter((file) => !WRITER_PAGES.has(file))
    .map((file) => ({ file, changed: new Date(gitDates(path.resolve(file))?.updated ?? 0) }))
    .filter((page) => page.changed < docsBefore)
    .sort((a, b) => a.changed - b.changed)

const postsBefore = monthsAgo(12)
const posts = markdown('pages/blog/posts')
    .map((file) => {
        const { data } = matter(fs.readFileSync(file, 'utf8'))
        return { file, title: data.title, changed: new Date(data.updated ?? data.date) }
    })
    .filter((post) => post.changed < postsBefore)
    .sort((a, b) => a.changed - b.changed)

console.log(`${docs.length} docs pages unchanged since ${day(docsBefore)}; ${posts.length} blog posts not updated since ${day(postsBefore)}.`)

if (!docs.length && !posts.length) {
    fs.writeFileSync(reportFile, '')
    process.exit(0)
}

const lines = ['Read each page against the app and the law as they are today. Fix what changed, then tick the page; a fix to a docs page, or a new `updated` date on a post, takes it off the next list.', '']
if (docs.length) {
    lines.push(`## Docs pages unchanged for 6 months`, '')
    for (const { file, changed } of docs) lines.push(`- [ ] [${url(file)}](${SITE}${url(file)}), last changed ${day(changed)} ([source](${REPO}/${file}))`)
    lines.push('')
}
if (posts.length) {
    lines.push(`## Blog posts not updated for 12 months`, '')
    for (const { file, title, changed } of posts) lines.push(`- [ ] [${title}](${SITE}${url(file)}), dated ${day(changed)} ([source](${REPO}/${file}))`)
    lines.push('')
}
const run = process.env.RUN_URL ? `From [this run](${process.env.RUN_URL}). ` : ''
lines.push(`${run}The next monthly run replaces this list, and closes the issue when nothing is due.`)
fs.writeFileSync(reportFile, lines.join('\n') + '\n')
