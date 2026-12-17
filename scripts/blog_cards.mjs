// yarn blog:cards [slug ...]: renders the 1200x630 share card of each blog post into pages/public/blog/cards/,
// and records what each card shows in cards.json, so the build can tell when a card is out of date.
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { chromium } from 'playwright-core'
import core from 'playwright-core/lib/coreBundle'
import { CARD_HASHES, CARDS, cardHash, loadBlog } from '../pages/.vitepress/blog/data.mjs'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const THEME = path.join(ROOT, 'node_modules/vitepress/dist/client/theme-default')
const file = (relative) => pathToFileURL(path.join(ROOT, relative)).href

if (!fs.existsSync(core.registry.registry.findExecutable('chromium-headless-shell').executablePath())) {
  throw new Error('Chromium missing: run npx playwright-core install chromium')
}

const blog = loadBlog({ cards: false })
const only = process.argv.slice(2)
const posts = blog.posts.filter((post) => !only.length || only.includes(post.slug))

// Colours and the font come from the site's own files; nothing loads from the network.
const page = ({ card }) => `<!doctype html>
<html>
<head>
<meta charset="utf-8">
<link rel="stylesheet" href="${pathToFileURL(path.join(THEME, 'styles/vars.css')).href}">
<link rel="stylesheet" href="${file('pages/.vitepress/theme/index.css')}">
<style>
  @font-face {
    font-family: Inter;
    font-weight: 100 900;
    src: url('${pathToFileURL(path.join(THEME, 'fonts/inter-roman-latin.woff2')).href}') format('woff2');
  }
  html, body { margin: 0; }
  body {
    box-sizing: border-box;
    display: flex;
    flex-direction: column;
    width: 1200px;
    height: 630px;
    padding: 0 72px;
    font-family: Inter, sans-serif;
    color: var(--vp-c-text-1);
    background: var(--vp-c-bg);
    border-top: 12px solid var(--vp-c-brand-1);
  }
  .kicker { font-size: 30px; line-height: 40px; font-weight: 600; color: var(--vp-c-brand-1); }
  main { margin: auto 0; }
  h1 {
    margin: 12px 0 0;
    font-size: 68px;
    line-height: 80px;
    font-weight: 700;
    letter-spacing: -0.02em;
    text-wrap: pretty;
    display: -webkit-box;
    -webkit-box-orient: vertical;
    -webkit-line-clamp: 3;
    overflow: hidden;
  }
  footer {
    display: flex;
    align-items: center;
    justify-content: space-between;
    height: 120px;
    margin: 0 -72px;
    padding: 0 72px;
    font-size: 28px;
    color: var(--vp-c-text-2);
    background: var(--vp-c-bg-soft);
  }
  .mark { font-size: 32px; font-weight: 700; letter-spacing: -0.01em; color: var(--vp-c-text-1); }
  .mark span { color: var(--vp-c-brand-1); }
  .by strong { color: var(--vp-c-text-1); font-weight: 600; }
</style>
</head>
<body>
  <main>
    <div class="kicker">${html(card.kicker)}</div>
    <!-- A non-breaking hyphen keeps words such as nil-rated on one line. -->
    <h1>${html(card.title).replaceAll('-', '\u2011')}</h1>
  </main>
  <footer>
    <div class="mark">India <span>Compliance</span></div>
    <div class="by"><strong>${html(card.byline)}</strong> · ${html(card.date)}</div>
  </footer>
</body>
</html>`

function html(text) {
  return String(text).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])
}

const browser = await chromium.launch()
try {
  const context = await browser.newContext({ viewport: { width: 1200, height: 630 } })
  await context.route('**/*', (route) => (route.request().url().startsWith('file:') ? route.continue() : route.abort()))
  const tab = await context.newPage()
  const scratch = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'blog-card-')), 'card.html')
  fs.mkdirSync(CARDS, { recursive: true })
  for (const post of posts) {
    fs.writeFileSync(scratch, page(post))
    await tab.goto(pathToFileURL(scratch).href)
    await tab.evaluate(() => document.fonts.ready)
    await tab.screenshot({ path: path.join(CARDS, `${post.slug}.png`) })
    console.log(`pages/public/blog/cards/${post.slug}.png`)
  }
  fs.rmSync(scratch)
  const hashes = fs.existsSync(CARD_HASHES) ? JSON.parse(fs.readFileSync(CARD_HASHES, 'utf8')) : {}
  for (const post of posts) hashes[post.slug] = cardHash(post.card)
  const sorted = Object.fromEntries(Object.entries(hashes).filter(([slug]) => blog.posts.some((p) => p.slug === slug)).sort())
  fs.writeFileSync(CARD_HASHES, `${JSON.stringify(sorted, null, 2)}\n`)
} finally {
  await browser.close()
}
