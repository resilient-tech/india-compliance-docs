import { computed } from 'vue'
import { useRoute } from 'vitepress'
import type { Post } from './posts.data'
import { data as allPosts } from './posts.data'

// The route can carry .html or a trailing slash, depending on how the page was reached.
export const routeKey = (path: string) => path.replace(/(\.html|\/)$/, '')

export default () => {
  const route = useRoute()

  const index = computed(() => allPosts.findIndex(p => p.url === routeKey(route.path)))

  const currentPost = computed<Post | undefined>(() => allPosts[index.value])
  // Posts are newest first, so the older post sits one place further down.
  const olderPost = computed<Post | undefined>(() => index.value < 0 ? undefined : allPosts[index.value + 1])
  const newerPost = computed<Post | undefined>(() => index.value < 1 ? undefined : allPosts[index.value - 1])

  function byAuthor(name: string): Post[] {
    return allPosts.filter(p => p.author === name)
  }

  return { allPosts, currentPost, olderPost, newerPost, byAuthor }
}
