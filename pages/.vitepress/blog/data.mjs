// Reads and checks the blog's posts, authors and topics; the config, the theme and the route loaders share it.
import { createHash } from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import matter from 'gray-matter'

export const SITE = 'https://docs.indiacompliance.app'
export const PAGES = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')
export const BLOG = path.join(PAGES, 'blog')
const POSTS = path.join(BLOG, 'posts')
export const CARDS = path.join(PAGES, 'public/blog/cards')
export const CARD_HASHES = path.join(CARDS, 'cards.json')

const REQUIRED = ['title', 'description', 'date', 'authors', 'topics']
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const USERNAME = /^[A-Za-z0-9][A-Za-z0-9._-]{0,99}$/
const HTTPS_URL = /^https:\/\/[^\s"'<>]+$/
const LINKS = {
  github: { label: 'GitHub', profile: (u) => `https://github.com/${u}` },
  linkedin: { label: 'LinkedIn', profile: (u) => `https://www.linkedin.com/in/${u}` },
  x: { label: 'X', profile: (u) => `https://x.com/${u}` },
  website: { label: 'Website' },
}

// cards: false lets the card script read the blog before the cards exist.
export function loadBlog({ cards = true } = {}) {
  const errors = []
  const topics = readTopics(errors)
  const authors = readAuthors(errors)
  const posts = fs
    .readdirSync(POSTS)
    .filter((file) => file.endsWith('.md'))
    .map((file) => readPost(file, { authors, topics, cards }, errors))

  if (errors.length) throw new Error(`The blog has ${errors.length} problem(s):\n  ${errors.join('\n  ')}`)

  posts.sort((a, b) => b.date.time - a.date.time)
  for (const post of posts) Object.assign(post, relatedPosts(post, posts))
  for (const author of Object.values(authors)) {
    const own = posts.filter((post) => post.authors.includes(author.slug))
    author.count = own.length
    author.since = own.at(-1)?.date.year ?? null
  }
  for (const topic of Object.values(topics)) {
    topic.count = posts.filter((post) => post.topics.includes(topic.slug)).length
  }
  return { posts, authors, topics }
}

function readYaml(file) {
  return matter.engines.yaml.parse(fs.readFileSync(path.join(BLOG, file), 'utf8')) ?? {}
}

function readTopics(errors) {
  const topics = {}
  for (const [slug, data] of Object.entries(readYaml('topics.yml'))) {
    if (!data?.label || !data?.description) errors.push(`topics.yml: ${slug} needs a label and a description`)
    checkScriptEnd(data, `topics.yml: ${slug}`, errors)
    topics[slug] = {
      slug,
      label: String(data?.label ?? slug),
      description: String(data?.description ?? ''),
      url: `/blog/topics/${slug}`,
      docs: data?.docs ? readDocLink(data.docs, 'docs', `topics.yml: ${slug}`, errors)[0] ?? null : null,
    }
  }
  return topics
}

function readAuthors(errors) {
  const authors = {}
  for (const [slug, data] of Object.entries(readYaml('authors.yml'))) {
    const where = `authors.yml: ${slug}`
    checkScriptEnd(data, where, errors)
    const name = String(data?.name ?? '')
    if (!name) errors.push(`${where}: name is missing`)
    if (data?.avatar && !fs.existsSync(path.join(BLOG, data.avatar))) errors.push(`${where}: no file ${data.avatar}`)
    authors[slug] = {
      slug,
      name: name || slug,
      role: String(data?.role ?? ''),
      bio: String(data?.bio ?? ''),
      avatar: data?.avatar ? path.basename(data.avatar) : '',
      initials: (name || slug).split(/\s+/).slice(0, 2).map((word) => word[0].toUpperCase()).join(''),
      url: `/blog/authors/${slug}`,
      links: readLinks(data?.links ?? {}, where, errors),
    }
  }
  return authors
}

// A username becomes a profile URL; anything else must be an https URL, so no page links to javascript: or http:.
function readLinks(links, where, errors) {
  return Object.entries(links).flatMap(([kind, value]) => {
    const known = LINKS[kind]
    const text = String(value ?? '')
    if (!text) return []
    if (!known) errors.push(`${where}: unknown link "${kind}"; use ${Object.keys(LINKS).join(', ')}`)
    else if (HTTPS_URL.test(text)) return [{ kind, label: known.label, url: text }]
    else if (known.profile && USERNAME.test(text)) return [{ kind, label: known.label, url: known.profile(text) }]
    else errors.push(`${where}: ${kind} must be a username or an https URL`)
    return []
  })
}

function readPost(file, { authors, topics, cards }, errors) {
  const slug = file.replace(/\.md$/, '')
  const where = `posts/${file}`
  const { data, content } = matter(fs.readFileSync(path.join(POSTS, file), 'utf8'))

  for (const field of REQUIRED) if (!list(data[field]).length) errors.push(`${where}: ${field} is missing`)
  checkScriptEnd(data, where, errors)
  for (const author of list(data.authors)) {
    if (!authors[author]) errors.push(`${where}: unknown author "${author}"; add it to pages/blog/authors.yml`)
  }
  for (const topic of list(data.topics)) {
    if (!topics[topic]) errors.push(`${where}: unknown topic "${topic}"; use one from pages/blog/topics.yml`)
  }

  const description = String(data.description ?? '').trim()
  if (description.length > 180) errors.push(`${where}: the description has ${description.length} characters; keep it to 180`)
  // The lede sits right above the body, so a description that repeats the opening says it twice.
  const [first = '', second = ''] = paragraphs(content)
  if (description && [first, second, `${first} ${second}`].some((text) => words(text) === words(description))) {
    errors.push(`${where}: the description repeats the opening of the post; write a summary instead`)
  }

  const date = readDate(data.date, `${where}: date`, errors)
  const updated = readDate(data.updated, `${where}: updated`, errors)
  // What the title card shows; the card script stores its hash, so a stale card stops the build.
  const card = {
    kicker: topics[list(data.topics)[0]]?.label ?? '',
    title: String(data.title ?? ''),
    byline: list(data.authors).map((slug) => authors[slug]?.name).join(', '),
    date: date?.text ?? '',
  }

  return {
    slug,
    url: `/blog/posts/${slug}`,
    title: String(data.title ?? ''),
    description,
    date,
    updated,
    authors: list(data.authors),
    topics: list(data.topics),
    minutes: readingMinutes(content),
    appliesTo: String(data.applies_to ?? ''),
    lawAsOf: readDate(data.law_as_of, `${where}: law_as_of`, errors),
    outdated: readOutdated(data.outdated, where, errors),
    relatedDocs: list(data.related_docs).flatMap((link) => readDocLink(link, 'related_docs', where, errors)),
    currentDocs: data.current_docs ? readDocLink(data.current_docs, 'current_docs', where, errors)[0] ?? null : null,
    card,
    image: readImage(data.image, slug, card, where, cards ? errors : []),
  }
}

// Posts that share the most topics first; the newest other posts fill what is left of the 2 places.
function relatedPosts(post, posts) {
  const shared = (other) => other.topics.filter((topic) => post.topics.includes(topic)).length
  const others = posts.filter((other) => other !== post)
  const related = others.filter(shared).sort((a, b) => shared(b) - shared(a) || b.date.time - a.date.time).slice(0, 2)
  const latest = others.filter((other) => !related.includes(other)).slice(0, 2 - related.length)
  const topics = post.topics.filter((topic) => related.some((pick) => pick.topics.includes(topic)))
  return { related: related.map((p) => p.slug), latest: latest.map((p) => p.slug), relatedTopics: topics }
}

export function readDocLink(link, field, where, errors) {
  const [page, anchor] = String(link).split('#')
  const file = page.startsWith('/docs/') && path.join(PAGES, `${page.replace(/\.md$/, '')}.md`)
  if (!file || !fs.existsSync(file)) {
    errors.push(`${where}: ${field} ${link} is not a docs page`)
    return []
  }
  const { data, content } = matter(fs.readFileSync(file, 'utf8'))
  const headings = [...content.matchAll(/^(#{1,6}) +(.+?)(?: *\{#([^}]+)\})? *$/gm)]
  const title = String(data.title ?? headings.find((h) => h[1] === '#')?.[2] ?? page)
  if (!anchor) return [{ link: page, title, section: '' }]
  const heading = headings.find((h) => (h[3] ?? slugify(h[2])) === anchor)
  if (!heading) {
    errors.push(`${where}: ${field} ${link} has no heading #${anchor}`)
    return []
  }
  return [{ link: `${page}#${anchor}`, title, section: heading[2] }]
}

function readOutdated(value, where, errors) {
  if (!value) return null
  const reason = String(value.reason ?? value)
  const link = value.link ? String(value.link) : ''
  if (link && !link.startsWith('/') && !HTTPS_URL.test(link)) errors.push(`${where}: outdated.link must start with / or https://`)
  return { reason, link }
}

// The title card is the share image unless the post sets its own.
function readImage(image, slug, card, where, errors) {
  if (image) {
    const url = String(image)
    if (!url.startsWith('/') && !HTTPS_URL.test(url)) errors.push(`${where}: image must start with / or https://`)
    if (url.startsWith('/') && !fs.existsSync(path.join(PAGES, 'public', url))) errors.push(`${where}: no file public${url}`)
    return { url: url.startsWith('/') ? SITE + url : url, src: url }
  }
  const stored = fs.existsSync(CARD_HASHES) ? JSON.parse(fs.readFileSync(CARD_HASHES, 'utf8')) : {}
  if (!fs.existsSync(path.join(CARDS, `${slug}.png`))) errors.push(`${where}: no title card; run yarn blog:cards`)
  else if (stored[slug] !== cardHash(card)) errors.push(`${where}: the title card is out of date; run yarn blog:cards`)
  return { url: `${SITE}/blog/cards/${slug}.png`, src: `/blog/cards/${slug}.png`, width: 1200, height: 630 }
}

export function cardHash(card) {
  return createHash('sha256').update(JSON.stringify(card)).digest('hex').slice(0, 16)
}

function readDate(value, where, errors) {
  if (value == null || value === '') return null
  const date = value instanceof Date ? new Date(value) : new Date(String(value))
  if (Number.isNaN(+date)) {
    errors.push(`${where} "${value}" is not a date; write it as 2026-11-07`)
    return null
  }
  // Noon UTC keeps the calendar day the same in every time zone.
  date.setUTCHours(12, 0, 0, 0)
  const day = `${date.getUTCDate()} ${MONTHS[date.getUTCMonth()]}`
  return { time: +date, iso: date.toISOString().slice(0, 10), year: date.getUTCFullYear(), day, text: `${day} ${date.getUTCFullYear()}` }
}

// VitePress puts page data in a script block, so this text would end it and the page would not compile.
function checkScriptEnd(data, where, errors) {
  if (/<\/script/i.test(JSON.stringify(data ?? ''))) errors.push(`${where}: holds </script>; write it another way`)
}

function list(value) {
  return (Array.isArray(value) ? value : value ? [value] : []).map(String)
}

function paragraphs(markdown) {
  return markdown.split(/\n\s*\n/).map((block) => block.trim()).filter((block) => /^[A-Za-z*_"]/.test(block))
}

function words(text) {
  return text.replace(/[*_`]/g, '').replace(/\s+/g, ' ').trim().toLowerCase()
}

// The same rules as VitePress's heading ids (@mdit-vue/shared slugify).
export function slugify(text) {
  return text
    .replace(/<[^>]+>|`/g, '')
    .normalize('NFKD')
    .replace(/[\u0000-\u001f]/g, '')
    .replace(/[\s~`!@#$%^&*()\-_+=[\]{}|\\;:"'“”‘’<>,.?/]+/g, '-')
    .replace(/-{2,}/g, '-')
    .replace(/^-+|-+$/g, '')
    .replace(/^(\d)/, '_$1')
    .toLowerCase()
}

function readingMinutes(markdown) {
  const count = markdown
    .replace(/<[^>]+>/g, ' ')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .split(/\s+/)
    .filter((word) => /\w/.test(word)).length
  return Math.max(1, Math.round(count / 200))
}
