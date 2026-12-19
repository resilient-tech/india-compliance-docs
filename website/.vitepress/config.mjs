import fs from 'node:fs'
import path from 'node:path'
import { defineConfig } from 'vitepress'
import { SITE, pageHead } from './head.mjs'

export default defineConfig({
  lang: 'en-IN',
  title: 'India Compliance',
  description: 'GST for ERPNext: the right tax on every invoice and bill, e-Invoices and e-Waybills when you submit, and GST returns from the same books. Free and open source.',
  // Multi-page mode ships no Vue runtime: each page is plain HTML and CSS, and only <script client> blocks run in the browser.
  mpa: true,
  cleanUrls: true,
  srcExclude: ['README.md'],
  sitemap: { hostname: `${SITE}/` },
  head: [
    ['link', { rel: 'icon', href: '/favicon.ico', sizes: '32x32' }],
    ['link', { rel: 'icon', href: '/favicon.svg', type: 'image/svg+xml' }],
    ['link', { rel: 'apple-touch-icon', href: '/apple-touch-icon.png' }],
    // Multi-page mode drops VitePress's appearance script; the site follows the system's light or dark, and has no switch.
    ['script', {}, "(()=>{const q=matchMedia('(prefers-color-scheme: dark)'),s=()=>document.documentElement.classList.toggle('dark',q.matches);s();q.addEventListener('change',s)})()"],
  ],
  // Every page sets Inter and Manrope above the fold, so the browser fetches them before it reads the CSS.
  transformHead: ({ pageData, siteData, assets }) => [
    ...assets
      .filter((href) => /\/(inter|manrope)-latin\.[\w-]+\.woff2$/.test(href))
      .map((href) => ['link', { rel: 'preload', as: 'font', type: 'font/woff2', href, crossorigin: '' }]),
    ...pageHead(pageData, siteData),
  ],
  // Multi-page mode needs neither file in the browser, and the site must not serve its package.json.
  buildEnd: ({ outDir }) => ['package.json', 'hashmap.json'].forEach((file) => fs.rmSync(path.join(outDir, file), { force: true })),
  vite: {
    // An inlined font breaks the content security policy, so fonts keep their own files.
    build: { assetsInlineLimit: (file) => (/\.woff2?$/.test(file) ? false : undefined) },
  },
})
