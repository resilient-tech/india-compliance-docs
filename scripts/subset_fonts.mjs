// yarn fonts: writes shared/fonts/ and the unicode-range of each Inter and JetBrains Mono face in shared/fonts.css,
// cut to Basic Latin plus the characters in scripts/font-chars.txt, so a page downloads only glyphs the site uses.
// yarn fonts --check: writes nothing, and exits 1 when the built pages use a character the list lacks that the fonts have a glyph for.
// yarn fonts --scan: first rebuilds font-chars.txt from the text of every page in pages/.vitepress/dist (run yarn docs:build before).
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

// HTML, scripts and styles all count: a page's text is in its HTML, and in its script chunk when the reader navigates to it.
function scan(dir) {
  const found = new Set()
  const walk = (folder) => {
    for (const entry of fs.readdirSync(folder, { withFileTypes: true })) {
      const file = path.join(folder, entry.name)
      if (entry.isDirectory()) walk(file)
      else if (/\.(html|js|css)$/.test(entry.name)) for (const char of fs.readFileSync(file, 'utf8')) if (char.codePointAt(0) > 126) found.add(char)
    }
  }
  walk(dir)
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

if (process.argv.includes('--check')) {
  const listed = new Set(fs.readFileSync(CHARS, 'utf8').replace(/\n+$/, ''))
  const glyphs = new Set()
  for (const source of [vitepress('inter-roman-latin.woff2'), vitepress('inter-roman-latin-ext.woff2'), vitepress('inter-roman-symbols.woff2'), fontsource('jetbrains-mono', 'jetbrains-mono-latin-wght-normal.woff2')]) {
    for (const point of await covered(source)) glyphs.add(point)
  }
  const missing = [...scan(path.join(ROOT, 'pages/.vitepress/dist'))].filter((char) => !listed.has(char) && glyphs.has(char.codePointAt(0)))
  for (const char of missing) console.log(`U+${char.codePointAt(0).toString(16).toUpperCase().padStart(4, '0')} ${char} is on a page but not in scripts/font-chars.txt`)
  if (missing.length) console.log('Run yarn fonts --scan and commit the result, or the character falls back to a system font.')
  process.exit(missing.length ? 1 : 0)
}

if (process.argv.includes('--scan')) fs.writeFileSync(CHARS, `${scan(path.join(ROOT, 'pages/.vitepress/dist'))}\n`)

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
