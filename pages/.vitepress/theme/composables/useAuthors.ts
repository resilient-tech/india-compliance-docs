import { computed } from 'vue'
import { useRoute } from 'vitepress'
import type { Author } from './authors.data'
import { data as allAuthors } from './authors.data'
import { routeKey } from './usePosts'

export default () => {
  const route = useRoute()

  const currentAuthor = computed<Author | undefined>(() =>
    allAuthors.find(a => a.url === routeKey(route.path)),
  )

  function findByName(name: string): Author | undefined {
    return allAuthors.find(a => a.name === name)
  }

  return { allAuthors, currentAuthor, findByName }
}
