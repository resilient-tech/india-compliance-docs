// Page titles, share tags, structured data and the Atom feed for the blog, all made from the blog's data.
import fs from 'node:fs'
import path from 'node:path'
import { jsonLd, LOGO, meta, PUBLISHER, shareTags } from '../head.mjs'
import { SITE } from './data.mjs'

export const BLOG_TITLE = 'India Compliance blog'
export const BLOG_LEDE = 'GST accounting and filing in ERPNext, by the team that builds India Compliance.'
const FEED = ['link', { rel: 'alternate', type: 'application/atom+xml', title: BLOG_TITLE, href: '/blog/feed.xml' }]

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
    FEED,
    jsonLd([schema, crumbs.length > 1 && breadcrumbs(crumbs)]),
  ]
}

function postHead(post, blog) {
  const url = SITE + post.url
  const modified = post.updated ?? post.date
  const image = { ...post.image, alt: post.title }
  return [
    ...shareTags({ type: 'article', title: post.title, description: post.description, url, image }),
    FEED,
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

// The sitemap date of a blog page: a post's last update, or the newest post that a list page shows.
export function blogLastmod(items, blog) {
  const changed = (post) => (post.updated ?? post.date).time
  return items.map((item) => {
    const url = `/${item.url}`
    const slug = url.split('/').pop()
    const posts = url === '/blog/' ? blog.posts
      : url.startsWith('/blog/topics/') ? blog.posts.filter((post) => post.topics.includes(slug))
        : url.startsWith('/blog/authors/') ? blog.posts.filter((post) => post.authors.includes(slug))
          : blog.posts.filter((post) => post.url === url)
    return posts.length ? { ...item, lastmod: new Date(Math.max(...posts.map(changed))).toISOString() } : item
  })
}

function breadcrumbs(items) {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, i) => ({ '@type': 'ListItem', position: i + 1, name: item.name, item: item.url })),
  }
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

export function xml(text) {
  return String(text).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' })[c])
}
