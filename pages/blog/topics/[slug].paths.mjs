// One page for each topic that has a post.
import { loadBlog } from '../../.vitepress/blog/data.mjs'

export default {
  paths: () =>
    Object.values(loadBlog().topics)
      .filter((topic) => topic.count)
      .map((topic) => ({ params: { slug: topic.slug } })),
}
