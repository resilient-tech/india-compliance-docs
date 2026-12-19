// Canonical link, share tags and structured data, made from each page's own title, description and path.
import { SITE } from './blog/data.mjs'

export const LOGO = { url: `${SITE}/logo.jpg`, width: 1920, height: 1080, alt: 'India Compliance logo' }
export const PUBLISHER = { '@type': 'Organization', name: 'Resilient Tech', url: 'https://www.resilient.tech/' }

// Head tags for a docs page, the home page and What's new; the blog makes its own in blog/meta.mjs.
export function docsPage(pageData, site, published) {
  const page = pageData.relativePath
  const url = page === 'index.md' ? `${SITE}/` : `${SITE}/${page.replace(/\.md$/, '')}`
  const title = pageData.title
  const description = pageData.description || site.description
  const isDoc = page.startsWith('docs/')
  const schema = isDoc
    ? {
        '@type': 'TechArticle',
        headline: title,
        description,
        url,
        ...(published && { datePublished: new Date(published).toISOString() }),
        ...(pageData.lastUpdated && { dateModified: new Date(pageData.lastUpdated).toISOString() }),
        author: PUBLISHER,
        image: LOGO.url,
        inLanguage: 'en-IN',
        mainEntityOfPage: { '@type': 'WebPage', '@id': url },
        publisher: PUBLISHER,
      }
    : page === 'index.md'
      ? { '@type': 'WebSite', name: 'India Compliance', description, url, inLanguage: 'en-IN', publisher: PUBLISHER }
      : { '@type': 'WebPage', name: title, description, url, inLanguage: 'en-IN', publisher: PUBLISHER }
  return [...shareTags({ type: isDoc ? 'article' : 'website', title, description, url, image: LOGO }), jsonLd([schema])]
}

export function shareTags({ type, title, description, url, image }) {
  return [
    ['link', { rel: 'canonical', href: url }],
    meta('og:type', type),
    meta('og:site_name', 'India Compliance'),
    meta('og:title', title),
    meta('og:description', description),
    meta('og:url', url),
    meta('og:image', image.url),
    meta('og:image:alt', image.alt),
    ...(image.width ? [meta('og:image:width', String(image.width)), meta('og:image:height', String(image.height))] : []),
    ['meta', { name: 'twitter:card', content: 'summary_large_image' }],
    ['meta', { name: 'twitter:title', content: title }],
    ['meta', { name: 'twitter:description', content: description }],
    ['meta', { name: 'twitter:image', content: image.url }],
    ['meta', { name: 'twitter:image:alt', content: image.alt }],
  ]
}

// OpenGraph reads property, not name.
export function meta(property, content) {
  return ['meta', { property, content }]
}

// Escaped so that a title holding </script> cannot end the script element.
export function jsonLd(graph) {
  const json = JSON.stringify({ '@context': 'https://schema.org', '@graph': graph.filter(Boolean) })
  return ['script', { type: 'application/ld+json' }, json.replace(/[<>&\u2028\u2029]/g, (c) => `\\u${c.charCodeAt(0).toString(16).padStart(4, '0')}`)]
}
