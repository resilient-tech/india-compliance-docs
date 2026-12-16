import { createContentLoader } from 'vitepress'

export interface Change {
  v: number
  url: string
  title: string
  text: string
}

declare const data: Change[]
export { data }

// Version notes come from each page's frontmatter, so the Versions page can't drift from the pages.
export default createContentLoader('docs/**/*.md', {
  includeSrc: true,
  transform: (pages): Change[] =>
    pages.flatMap(({ url, src, frontmatter: { changes = [] } }) => {
      // Leaves out an id at the end of the heading, such as {#gstr-1-beta}.
      const title = /^# (.+?)(?: *\{#[^}]+\})?$/m.exec(src ?? '')?.[1] ?? url
      return changes.map(({ v, text }: Change) => ({ v, url, title, text }))
    }),
})
