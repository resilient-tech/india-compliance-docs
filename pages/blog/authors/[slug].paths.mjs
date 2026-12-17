// One page for each author who has a post.
import { loadBlog } from '../../.vitepress/blog/data.mjs'

export default {
  paths: () =>
    Object.values(loadBlog().authors)
      .filter((author) => author.count)
      .map((author) => ({ params: { slug: author.slug } })),
}
