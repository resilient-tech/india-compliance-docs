import { computed } from 'vue'
import { useData } from 'vitepress'
import { data as blog } from './blog.data'
import type { Author, Post, Topic } from './blog.data'

// Vite gives each avatar a hashed URL at build time.
const avatars = import.meta.glob<string>('../../../blog/authors/assets/*', { eager: true, query: '?url', import: 'default' })

export const avatarUrl = (file: string) => avatars[`../../../blog/authors/assets/${file}`] ?? ''

export function useBlog() {
  const { page } = useData()
  // A generated page reports its own path, such as blog/authors/smit-vora.md.
  const slugIn = (folder: string) => {
    const [, slug] = page.value.relativePath.match(new RegExp(`^blog/${folder}/(.+)\\.md$`)) ?? []
    return slug ?? ''
  }

  const post = computed<Post | undefined>(() => blog.posts.find((p) => p.slug === slugIn('posts')))
  const author = computed<Author | undefined>(() => blog.authors[slugIn('authors')])
  const topic = computed<Topic | undefined>(() => blog.topics[slugIn('topics')])

  const postsBy = (author: string) => blog.posts.filter((p) => p.authors.includes(author))
  const postsOn = (topic: string) => blog.posts.filter((p) => p.topics.includes(topic))
  const findPost = (slug: string) => blog.posts.find((p) => p.slug === slug)!

  return { blog, post, author, topic, postsBy, postsOn, findPost }
}
