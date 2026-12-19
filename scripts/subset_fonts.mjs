// yarn fonts: writes shared/fonts/ and the unicode-range of each Inter and JetBrains Mono face in shared/fonts.css,
// cut to Basic Latin plus the characters in scripts/font-chars.txt, so a page downloads only glyphs the site uses.
// yarn fonts --check: writes nothing, and exits 1 when the built pages use a character the list lacks that the fonts have a glyph for,
// or when a listed character is missing from the committed font file or unicode-range that should serve it.
// yarn fonts --scan: first rebuilds font-chars.txt from the text of every page of both sites (run yarn docs:build and yarn website:build before).
import fs from 'node:fs'
import path from 'node:path'
import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'
import subsetFont from 'subset-font'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const OUT = path.join(ROOT, 'shared/fonts')
const CHARS = path.join(ROOT, 'scripts/font-chars.txt')
const CSS = path.join(ROOT, 'shared/fonts.css')
const require = createRequire(import.meta.url)
const packageDir = (pkg) => path.dirname(require.resolve(`${pkg}/package.json`))
const fontsource = (pkg, file) => fs.readFileSync(path.join(packageDir(`@fontsource-variable/${pkg}`), 'files', file))
// Inter comes from the files VitePress ships, not fontsource's: they carry the optical size axis and the glyphs the site renders today.
const vitepress = (file) => fs.readFileSync(path.join(packageDir('vitepress'), 'dist/client/theme-default/fonts', file))

// Each site's build that exists: CI builds one site per job, and the two share the font files.
const BUILDS = ['pages/.vitepress/dist', 'website/.vitepress/dist'].map((dir) => path.join(ROOT, dir)).filter((dir) => fs.existsSync(dir))

// HTML, scripts and styles all count: a page's text is in its HTML, and in its script chunk when the reader navigates to it.
function scan(dirs) {
  const found = new Set()
  const walk = (folder) => {
    for (const entry of fs.readdirSync(folder, { withFileTypes: true })) {
      const file = path.join(folder, entry.name)
      if (entry.isDirectory()) walk(file)
      else if (/\.(html|js|css)$/.test(entry.name)) for (const char of fs.readFileSync(file, 'utf8')) if (char.codePointAt(0) > 126) found.add(char)
    }
  }
  dirs.forEach(walk)
  return [...found].sort((a, b) => a.codePointAt(0) - b.codePointAt(0)).join('')
}

// The code points a font file has a glyph for, read from its cmap (formats 4 and 12).
async function covered(source) {
  const sfnt = await subsetFont(source, '', { targetFormat: 'sfnt', keepAllGlyphs: true })
  const view = new DataView(sfnt.buffer, sfnt.byteOffset, sfnt.byteLength)
  let cmap
  for (let i = 0; i < view.getUint16(4); i++) if (Buffer.from(sfnt.subarray(12 + i * 16, 16 + i * 16)).toString() === 'cmap') cmap = view.getUint32(20 + i * 16)
  const points = new Set()
  for (let i = 0; i < view.getUint16(cmap + 2); i++) {
    const table = cmap + view.getUint32(cmap + 8 + i * 8)
    const format = view.getUint16(table)
    if (format === 12) {
      for (let g = 0; g < view.getUint32(table + 12); g++) {
        const group = table + 16 + g * 12
        for (let c = view.getUint32(group); c <= view.getUint32(group + 4); c++) points.add(c)
      }
    } else if (format === 4) {
      const segments = view.getUint16(table + 6) / 2
      const ends = table + 14
      const starts = ends + segments * 2 + 2
      for (let s = 0; s < segments; s++) {
        const [start, end] = [view.getUint16(starts + s * 2), view.getUint16(ends + s * 2)]
        if (start !== 0xffff) for (let c = start; c <= end; c++) points.add(c)
      }
    }
  }
  return points
}

const unicodeRange = (points) => {
  const sorted = [...points].sort((a, b) => a - b)
  const ranges = []
  for (const point of sorted) {
    const last = ranges.at(-1)
    if (last && point === last[1] + 1) last[1] = point
    else ranges.push([point, point])
  }
  const hex = (n) => n.toString(16).toUpperCase().padStart(4, '0')
  return ranges.map(([from, to]) => (from === to ? `U+${hex(from)}` : `U+${hex(from)}-${hex(to)}`)).join(',')
}

// The faces in cut order; the first one whose source has a glyph for a character serves it.
const faces = (sources) => [
  ['inter-latin', sources.latin],
  ['inter-rupee', sources.ext],
  ['inter-symbols', sources.symbols],
  ['jetbrains-mono-latin', sources.mono],
]

const rangeOf = (css, name) => {
  const match = new RegExp(`url\\(\\./fonts/${name}\\.woff2\\)[^}]*?unicode-range: ([^;]+);`).exec(css)
  if (!match) throw new Error(`No unicode-range for ${name} in shared/fonts.css`)
  return match[1].split(',').map((part) => part.trim().replace('U+', '').split('-').map((hex) => parseInt(hex, 16))).map(([from, to = from]) => [from, to])
}

if (process.argv.includes('--check')) {
  const listed = new Set(fs.readFileSync(CHARS, 'utf8').replace(/\n+$/, ''))
  const sources = {
    latin: vitepress('inter-roman-latin.woff2'),
    ext: vitepress('inter-roman-latin-ext.woff2'),
    symbols: vitepress('inter-roman-symbols.woff2'),
    mono: fontsource('jetbrains-mono', 'jetbrains-mono-latin-wght-normal.woff2'),
  }
  const glyphs = new Set()
  const byFace = new Map()
  for (const [name, source] of faces(sources)) {
    const points = await covered(source)
    byFace.set(name, points)
    for (const point of points) glyphs.add(point)
  }
  const code = (char) => `U+${char.codePointAt(0).toString(16).toUpperCase().padStart(4, '0')}`
  const missing = [...scan(BUILDS)].filter((char) => !listed.has(char) && glyphs.has(char.codePointAt(0)))
  for (const char of missing) console.log(`${code(char)} ${char} is on a page but not in scripts/font-chars.txt`)
  if (missing.length) console.log('Run yarn fonts --scan and commit the result, or the character falls back to a system font.')

  // The list is only an input: the fonts and the unicode-range are what readers download.
  const css = fs.readFileSync(CSS, 'utf8')
  const shipped = new Map()
  for (const [name] of faces(sources)) {
    shipped.set(name, { points: await covered(fs.readFileSync(path.join(OUT, `${name}.woff2`))), range: rangeOf(css, name) })
  }
  const unshipped = []
  for (const char of listed) {
    const point = char.codePointAt(0)
    const [name] = faces(sources).find(([face]) => byFace.get(face).has(point)) ?? []
    if (!name) continue
    const { points, range } = shipped.get(name)
    const inFile = points.has(point)
    const inRange = range.some(([from, to]) => point >= from && point <= to)
    if (!inFile || !inRange) {
      unshipped.push(char)
      console.log(`${code(char)} ${char} is in scripts/font-chars.txt but ${[!inFile && `not in shared/fonts/${name}.woff2`, !inRange && `outside the unicode-range of ${name} in shared/fonts.css`].filter(Boolean).join(' and ')}`)
    }
  }
  if (unshipped.length) console.log('Run yarn fonts and commit the result.')
  process.exit(missing.length || unshipped.length ? 1 : 0)
}

if (process.argv.includes('--scan')) fs.writeFileSync(CHARS, `${scan(BUILDS)}\n`)

const wanted = new Set([...Array(0x7f - 0x20).keys()].map((i) => i + 0x20))
for (const char of fs.readFileSync(CHARS, 'utf8').replace(/\n+$/, '')) wanted.add(char.codePointAt(0))

fs.mkdirSync(OUT, { recursive: true })
let css = fs.readFileSync(CSS, 'utf8')

// Each file takes the wanted characters it has and the files before it do not, so no character downloads twice.
const placed = new Set()
async function cut(name, source) {
  const points = [...await covered(source)].filter((point) => wanted.has(point) && !placed.has(point))
  points.forEach((point) => placed.add(point))
  fs.writeFileSync(path.join(OUT, `${name}.woff2`), await subsetFont(source, String.fromCodePoint(...points), { targetFormat: 'woff2' }))
  const face = new RegExp(`(url\\(\\./fonts/${name}\\.woff2\\)[^}]*?unicode-range: )[^;]+;`)
  if (!face.test(css)) throw new Error(`No unicode-range for ${name} in shared/fonts.css`)
  css = css.replace(face, `$1${unicodeRange(points)};`)
}

await cut('inter-latin', vitepress('inter-roman-latin.woff2'))
await cut('inter-rupee', vitepress('inter-roman-latin-ext.woff2'))
await cut('inter-symbols', vitepress('inter-roman-symbols.woff2'))
placed.clear()
await cut('jetbrains-mono-latin', fontsource('jetbrains-mono', 'jetbrains-mono-latin-wght-normal.woff2'))
fs.writeFileSync(CSS, css)

fs.writeFileSync(path.join(OUT, 'manrope-latin.woff2'), fontsource('manrope', 'manrope-latin-wght-normal.woff2'))

for (const file of fs.readdirSync(OUT).sort()) console.log(`${file} ${(fs.statSync(path.join(OUT, file)).size / 1024).toFixed(1)} KB`)
