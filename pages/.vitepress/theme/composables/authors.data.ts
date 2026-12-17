import * as path from 'path'
import * as fs from 'fs'
import useBlogFile from './useBlogFile.ts'

const { folderDir, readFrontMatter } = useBlogFile()

const dir = folderDir('authors')

export interface Author {
  name: string
  url: string
  data: Record<string, any>
}

declare const data: Author[]
export { data }

async function load(): Promise<Author[]> {
  return fs
    .readdirSync(dir)
    .filter(file => file.endsWith('.md'))
    .map(getAuthor)
    .sort((a, b) => a.name.localeCompare(b.name))
}

export default {
  watch: path.join(dir, '*.md'),
  load,
}

function getAuthor(file: string): Author {
  const { data } = readFrontMatter(file, dir)
  return {
    name: data.name,
    url: `/blog/authors/${file.replace(/\.md$/, '')}`,
    data,
  }
}
