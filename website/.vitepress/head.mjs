// Canonical link, share tags and structured data for each website page, from its own title, description and path.
import fs from 'node:fs'

export const SITE = 'https://indiacompliance.app'

const PUBLISHER = { '@type': 'Organization', '@id': 'https://www.resilient.tech/#organization', name: 'Resilient Tech', url: 'https://www.resilient.tech/' }

// yarn brand draws each page's card from its title; the build stops when a page has none, so no share shows a broken image.
function image(path, title) {
  const slug = path.replace(/\/$/, '').replaceAll('/', '-') || 'home'
  if (!fs.existsSync(new URL(`public/cards/${slug}.png`, new URL('../', import.meta.url)))) throw new Error(`website/public/cards/${slug}.png is missing: run yarn brand`)
  return { url: `${SITE}/cards/${slug}.png`, width: 1200, height: 630, alt: title }
}

export function pageHead(pageData, siteData) {
  const page = pageData.relativePath
  if (pageData.isNotFound || page === '404.md') return [['meta', { name: 'robots', content: 'noindex' }]]
  const path = page.replace(/(^|\/)index\.md$/, '$1').replace(/\.md$/, '')
  const url = `${SITE}/${path}`
  const title = pageData.title
  const description = pageData.description || siteData.description
  const card = image(path, title)
  return [
    ['link', { rel: 'canonical', href: url }],
    meta('og:type', 'website'),
    meta('og:site_name', 'India Compliance'),
    meta('og:locale', 'en_IN'),
    meta('og:title', title),
    meta('og:description', description),
    meta('og:url', url),
    meta('og:image', card.url),
    meta('og:image:width', String(card.width)),
    meta('og:image:height', String(card.height)),
    meta('og:image:alt', card.alt),
    ['meta', { name: 'twitter:card', content: 'summary_large_image' }],
    jsonLd(page === 'index.md' ? homeSchema(url, description) : [{ '@type': 'WebPage', name: title, description, url, inLanguage: 'en-IN', publisher: PUBLISHER }]),
  ]
}

// The facts a search engine or an AI assistant can quote: what the app is, what it runs on, its licence and its price.
function homeSchema(url, description) {
  return [
    { '@type': 'WebSite', name: 'India Compliance', url, inLanguage: 'en-IN', publisher: PUBLISHER },
    PUBLISHER,
    {
      '@type': 'SoftwareApplication',
      name: 'India Compliance',
      description,
      url,
      applicationCategory: 'BusinessApplication',
      operatingSystem: 'ERPNext version 15 and 16',
      license: 'https://www.gnu.org/licenses/gpl-3.0.html',
      isAccessibleForFree: true,
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'INR' },
      softwareHelp: { '@type': 'CreativeWork', url: 'https://docs.indiacompliance.app/' },
      publisher: { '@id': PUBLISHER['@id'] },
    },
  ]
}

// OpenGraph reads property, not name.
function meta(property, content) {
  return ['meta', { property, content }]
}

// Escaped so that a title holding </script> cannot end the script element.
function jsonLd(graph) {
  const json = JSON.stringify({ '@context': 'https://schema.org', '@graph': graph })
  return ['script', { type: 'application/ld+json' }, json.replace(/[<>&\u2028\u2029]/g, (c) => `\\u${c.charCodeAt(0).toString(16).padStart(4, '0')}`)]
}
