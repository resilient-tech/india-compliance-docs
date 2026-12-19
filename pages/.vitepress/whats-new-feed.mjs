// The Atom feed of What's new, made from its entries the way blog/meta.mjs makes the blog's feed.
import fs from 'node:fs'
import path from 'node:path'
import { SITE } from './blog/data.mjs'
import { xml } from './blog/meta.mjs'
import { formatDate } from './dates.mjs'
import entries, { anchor, KINDS } from './whats-new.mjs'

const TITLE = "India Compliance: What's new"
export const WHATS_NEW_FEED = ['link', { rel: 'alternate', type: 'application/atom+xml', title: TITLE, href: '/whats-new/feed.xml' }]

// An entry's date is a day in India, so it starts at midnight in India.
const stamp = (day) => `${day}T00:00:00+05:30`

export function whatsNewFeed() {
  const newest = [...entries].sort((a, b) => b.date.localeCompare(a.date))
  const items = newest.map((entry) => {
    const url = `${SITE}/whats-new#${anchor(entry)}`
    const summary = `${entry.from ? `From ${formatDate(entry.from)}. ` : ''}${entry.summary}`
    const details = `Version ${entry.release}.${entry.source ? ` Source: ${entry.source}.` : ''}`
    // The content is HTML sent as text, so its own text is escaped once for HTML and once more for XML.
    const html = [
      `<p>${xml(summary)}</p>`,
      `<p>${xml(details)}</p>`,
      entry.link && `<p><a href="${xml(SITE + entry.link)}">Read about it in the docs</a></p>`,
    ].filter(Boolean).join('')
    return `  <entry>
    <title>${xml(entry.title)}</title>
    <link rel="alternate" type="text/html" href="${xml(url)}"/>
${entry.link ? `    <link rel="related" type="text/html" href="${xml(SITE + entry.link)}"/>\n` : ''}    <id>${xml(url)}</id>
    <published>${stamp(entry.date)}</published>
    <updated>${stamp(entry.date)}</updated>
    <category term="${entry.kind}" label="${xml(KINDS[entry.kind])}"/>
    <summary>${xml(summary)}</summary>
    <content type="html">${xml(html)}</content>
  </entry>`
  })
  return `<?xml version="1.0" encoding="utf-8"?>
<?xml-stylesheet type="text/css" href="/whats-new/feed.css"?>
<feed xmlns="http://www.w3.org/2005/Atom" xml:lang="en-IN">
  <a xmlns="http://www.w3.org/1999/xhtml" href="/whats-new">Read these changes on What's new</a>
  <title>${xml(TITLE)}</title>
  <subtitle>Changes to GST rules, government portals and India Compliance, newest first, with the version that has each change.</subtitle>
  <link rel="alternate" type="text/html" href="${SITE}/whats-new"/>
  <link rel="self" type="application/atom+xml" href="${SITE}/whats-new/feed.xml"/>
  <id>${SITE}/whats-new</id>
  <updated>${stamp(newest[0].date)}</updated>
  <author><name>Resilient Tech</name><uri>https://www.resilient.tech/</uri></author>
  <icon>${SITE}/favicon.ico</icon>
  <rights>Copyright ${new Date().getUTCFullYear()} Resilient Tech</rights>
${items.join('\n')}
</feed>
`
}

export function writeWhatsNewFeed(outDir) {
  fs.mkdirSync(path.join(outDir, 'whats-new'), { recursive: true })
  fs.writeFileSync(path.join(outDir, 'whats-new/feed.xml'), whatsNewFeed())
}
