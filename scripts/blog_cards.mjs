// yarn blog:cards [slug ...]: renders the 1200x630 share card of each blog post into pages/public/blog/cards/.
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { chromium } from 'playwright-core'
import core from 'playwright-core/lib/coreBundle'
import { CARDS, loadBlog } from '../pages/.vitepress/blog/data.mjs'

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
const page = (post) => `<!doctype html>
<html class="dark">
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
    padding: 72px 80px;
    font-family: Inter, sans-serif;
    color: var(--vp-c-text-1);
    background: var(--vp-c-bg);
  }
  .mark { font-size: 28px; font-weight: 600; color: var(--vp-c-brand-1); }
  .mark span { color: var(--vp-c-text-2); font-weight: 500; }
  h1 {
    margin: auto 0;
    font-size: 64px;
    line-height: 76px;
    font-weight: 700;
    letter-spacing: -0.02em;
    text-wrap: balance;
    display: -webkit-box;
    -webkit-box-orient: vertical;
    -webkit-line-clamp: 4;
    overflow: hidden;
  }
  .by { font-size: 28px; line-height: 36px; color: var(--vp-c-text-2); }
  .by strong { color: var(--vp-c-text-1); font-weight: 500; }
</style>
</head>
<body>
  <div class="mark">India Compliance <span>Blog</span></div>
  <h1>${html(post.title)}</h1>
  <div class="by"><strong>${html(post.authors.map((slug) => blog.authors[slug].name).join(', '))}</strong> · ${html(post.topics.map((slug) => blog.topics[slug].label).join(' · '))}</div>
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
} finally {
  await browser.close()
}
