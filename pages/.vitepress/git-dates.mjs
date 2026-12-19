// When each page was first published and last changed, from git, skipping the commits in .git-blame-ignore-revs.
import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

let root, pages

// { published, updated } in ms for the page at this absolute path; undefined when git has no history for it.
export function gitDates(file) {
  root ??= execFileSync('git', ['rev-parse', '--show-toplevel'], { cwd: path.dirname(fileURLToPath(import.meta.url)), encoding: 'utf8' }).trim()
  pages ??= readHistory()
  return pages.get(path.relative(root, file))
}

function readHistory() {
  const ignorePath = path.join(root, '.git-blame-ignore-revs')
  const ignored = new Set(
    fs.existsSync(ignorePath)
      ? fs.readFileSync(ignorePath, 'utf8').split('\n').map((line) => line.trim()).filter((line) => line && !line.startsWith('#'))
      : [],
  )
  // Newest commit first, over the whole repo, so a page moved in from another folder keeps its history.
  const log = execFileSync('git', ['log', '--no-merges', '-M', '--name-status', '--format=%x1e%H %at'], {
    cwd: root,
    encoding: 'utf8',
    maxBuffer: 64 * 1024 * 1024,
  })
  const current = new Map()
  const dates = new Map()
  for (const record of log.split('\x1e').slice(1)) {
    const [head, ...changes] = record.trim().split('\n')
    const [hash, seconds] = head.split(' ')
    const time = Number(seconds) * 1000
    for (const change of changes) {
      const [status, ...paths] = change.split('\t')
      if (!status) continue
      const file = paths.at(-1)
      const page = current.get(file) ?? file
      if (status.startsWith('R')) current.set(paths[0], page)
      if (ignored.has(hash)) continue
      const known = dates.get(page)
      if (known) known.published = time
      else dates.set(page, { published: time, updated: time })
    }
  }
  return dates
}
