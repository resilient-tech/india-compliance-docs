// Page titles, share tags, structured data and the Atom feed for the blog, all made from the blog's data.
import fs from 'node:fs'
import path from 'node:path'
import { SITE } from './data.mjs'

export const BLOG_TITLE = 'India Compliance blog'
export const BLOG_LEDE = 'GST accounting and filing in ERPNext, by the team that builds India Compliance.'
const LOGO = { url: `${SITE}/logo.jpg`, width: 1200, height: 675, alt: 'India Compliance logo' }
const PUBLISHER = { '@type': 'Organization', name: 'Resilient Tech', url: 'https://www.resilient.tech/' }

// Sets the title and description of a generated page, and returns the head tags for any blog page.
export function blogPage(pageData, blog) {
  const page = pageData.relativePath
  const slug = pageData.params?.slug ?? path.basename(page, '.md')
  if (page.startsWith('blog/posts/')) return postHead(blog.posts.find((post) => post.slug === slug), blog)

  const url = page === 'blog/index.md' ? `${SITE}/blog/` : `${SITE}/${page.replace(/\.md$/, '')}`
  const crumbs = [{ name: 'Blog', url: `${SITE}/blog/` }]
  const author = page.startsWith('blog/authors/') && blog.authors[slug]
  const topic = page.startsWith('blog/topics/') && blog.topics[slug]
  if (author) {
    pageData.title = author.name
    pageData.description = author.bio || `Posts by ${author.name} on the ${BLOG_TITLE}.`
  } else if (topic) {
    pageData.title = `${topic.label} posts`
    pageData.description = topic.description
  } else {
    pageData.title = 'Blog'
    pageData.description = BLOG_LEDE
  }
  const title = page === 'blog/index.md' ? BLOG_TITLE : `${pageData.title} | India Compliance`
  const schema = author
    ? { '@type': 'ProfilePage', url, mainEntity: { '@type': 'Person', name: author.name, url, sameAs: author.links.map((l) => l.url) } }
    : { '@type': page === 'blog/index.md' ? 'Blog' : 'CollectionPage', name: title, description: pageData.description, url, publisher: PUBLISHER }
  if (author || topic) crumbs.push({ name: pageData.title, url })
  return [
    ...shareTags({ type: 'website', title, description: pageData.description, url, image: LOGO }),
    jsonLd([schema, crumbs.length > 1 && breadcrumbs(crumbs)]),
  ]
}

function postHead(post, blog) {
  const url = SITE + post.url
  const modified = post.updated ?? post.date
  const image = { ...post.image, alt: post.title }
  return [
    ...shareTags({ type: 'article', title: post.title, description: post.description, url, image }),
    meta('article:published_time', post.date.iso),
    meta('article:modified_time', modified.iso),
    ...post.topics.map((topic) => meta('article:tag', blog.topics[topic].label)),
    jsonLd([
      {
        '@type': 'BlogPosting',
        headline: post.title,
        description: post.description,
        datePublished: post.date.iso,
        dateModified: modified.iso,
        author: post.authors.map((slug) => ({ '@type': 'Person', name: blog.authors[slug].name, url: SITE + blog.authors[slug].url })),
        image: image.url,
        mainEntityOfPage: { '@type': 'WebPage', '@id': url },
        publisher: PUBLISHER,
      },
      breadcrumbs([{ name: 'Blog', url: `${SITE}/blog/` }, { name: post.title, url }]),
    ]),
  ]
}

function shareTags({ type, title, description, url, image }) {
  return [
    ['link', { rel: 'canonical', href: url }],
    ['link', { rel: 'alternate', type: 'application/atom+xml', title: BLOG_TITLE, href: '/blog/feed.xml' }],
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
    ...(image.width ? [['meta', { name: 'twitter:image:width', content: String(image.width) }], ['meta', { name: 'twitter:image:height', content: String(image.height) }]] : []),
  ]
}

// OpenGraph reads property; VitePress drops a site-wide tag only when a page tag has the same name.
function meta(property, content) {
  return ['meta', { property, name: property, content }]
}

function breadcrumbs(items) {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, i) => ({ '@type': 'ListItem', position: i + 1, name: item.name, item: item.url })),
  }
}

// Escaped so that a title holding </script> cannot end the script element.
function jsonLd(graph) {
  const json = JSON.stringify({ '@context': 'https://schema.org', '@graph': graph.filter(Boolean) })
  return ['script', { type: 'application/ld+json' }, json.replace(/[<>&\u2028\u2029]/g, (c) => `\\u${c.charCodeAt(0).toString(16).padStart(4, '0')}`)]
}

export function atomFeed(blog) {
  const stamp = (date) => new Date(date.time).toISOString()
  const newest = Math.max(...blog.posts.map((post) => (post.updated ?? post.date).time))
  const entries = blog.posts.map((post) => {
    const url = SITE + post.url
    const authors = post.authors.map((slug) => blog.authors[slug])
    return `  <entry>
    <title>${xml(post.title)}</title>
    <link rel="alternate" type="text/html" href="${xml(url)}"/>
    <id>${xml(url)}</id>
    <published>${stamp(post.date)}</published>
    <updated>${stamp(post.updated ?? post.date)}</updated>
${authors.map((a) => `    <author><name>${xml(a.name)}</name><uri>${xml(SITE + a.url)}</uri></author>`).join('\n')}
${post.topics.map((t) => `    <category term="${xml(t)}" label="${xml(blog.topics[t].label)}"/>`).join('\n')}
    <summary>${xml(post.description)}</summary>
  </entry>`
  })
  return `<?xml version="1.0" encoding="utf-8"?>
<?xml-stylesheet type="text/css" href="/blog/feed.css"?>
<feed xmlns="http://www.w3.org/2005/Atom">
  <a xmlns="http://www.w3.org/1999/xhtml" href="/blog/">Read these posts on the blog</a>
  <title>${BLOG_TITLE}</title>
  <subtitle>${xml(BLOG_LEDE)}</subtitle>
  <link rel="alternate" type="text/html" href="${SITE}/blog/"/>
  <link rel="self" type="application/atom+xml" href="${SITE}/blog/feed.xml"/>
  <id>${SITE}/blog/</id>
  <updated>${new Date(newest).toISOString()}</updated>
  <icon>${SITE}/favicon.ico</icon>
  <rights>Copyright ${new Date().getUTCFullYear()} Resilient Tech</rights>
${entries.join('\n')}
</feed>
`
}

export function writeFeed(outDir, blog) {
  fs.mkdirSync(path.join(outDir, 'blog'), { recursive: true })
  fs.writeFileSync(path.join(outDir, 'blog/feed.xml'), atomFeed(blog))
}

function xml(text) {
  return String(text).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' })[c])
}
