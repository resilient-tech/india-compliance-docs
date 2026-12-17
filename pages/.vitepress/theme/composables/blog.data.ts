import path from 'node:path'
import { BLOG, loadBlog } from '../../blog/data.mjs'

export interface BlogDate { time: number, iso: string, year: number, day: string, text: string }
export interface AuthorLink { kind: 'github' | 'linkedin' | 'x' | 'website', label: string, url: string }

export interface Author {
  slug: string
  name: string
  role: string
  bio: string
  avatar: string
  initials: string
  url: string
  links: AuthorLink[]
  count: number
  since: number | null
}

export interface DocLink { link: string, title: string, section: string }

export interface Topic { slug: string, label: string, description: string, url: string, count: number, docs: DocLink | null }

export interface Post {
  slug: string
  url: string
  title: string
  description: string
  date: BlogDate
  updated: BlogDate | null
  authors: string[]
  topics: string[]
  minutes: number
  appliesTo: string
  lawAsOf: BlogDate | null
  outdated: { reason: string, link: string } | null
  relatedDocs: DocLink[]
  currentDocs: DocLink | null
  image: { url: string, src: string }
  related: string[]
  latest: string[]
  relatedTopics: string[]
}

export interface Blog {
  posts: Post[]
  authors: Record<string, Author>
  topics: Record<string, Topic>
}

declare const data: Blog
export { data }

export default {
  watch: [path.join(BLOG, '*.yml'), path.join(BLOG, 'posts/*.md')],
  load: () => loadBlog({ warn: true }),
}
