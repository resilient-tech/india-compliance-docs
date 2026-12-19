// yarn fonts: writes shared/fonts/, so the site loads one Inter file plus tiny ones for the rupee sign, the check mark and the arrow,
// instead of VitePress's latin, latin-ext and symbols subsets.
import fs from 'node:fs'
import path from 'node:path'
import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'
import subsetFont from 'subset-font'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const OUT = path.join(ROOT, 'shared/fonts')
const require = createRequire(import.meta.url)
const packageDir = (pkg) => path.dirname(require.resolve(`${pkg}/package.json`))
const fontsource = (pkg, file) => path.join(packageDir(`@fontsource-variable/${pkg}`), 'files', file)
// Inter comes from the files VitePress ships, not fontsource's: they carry the optical size axis and the glyphs the site renders today.
const vitepress = (file) => fs.readFileSync(path.join(packageDir('vitepress'), 'dist/client/theme-default/fonts', file))

const codepoints = (ranges) => ranges.split(',').flatMap((range) => {
  const [from, to = from] = range.replace(/U\+/g, '').split('-').map((hex) => parseInt(hex, 16))
  return Array.from({ length: to - from + 1 }, (_, i) => String.fromCodePoint(from + i))
}).join('')
// The first face in fonts.css is Inter's latin one; the file is cut to exactly what its range asks for.
const latinRange = fs.readFileSync(path.join(ROOT, 'shared/fonts.css'), 'utf8').match(/unicode-range: ([^;]+);/)[1]

fs.mkdirSync(OUT, { recursive: true })
const write = async (name, source, text) => fs.writeFileSync(path.join(OUT, name), await subsetFont(source, text, { targetFormat: 'woff2' }))

await write('inter-latin.woff2', vitepress('inter-roman-latin.woff2'), codepoints(latinRange))
await write('inter-rupee.woff2', vitepress('inter-roman-latin-ext.woff2'), '₹')
await write('inter-symbols.woff2', vitepress('inter-roman-symbols.woff2'), '✓→')

for (const [name, pkg, file] of [
  ['manrope-latin', 'manrope', 'manrope-latin-wght-normal.woff2'],
  ['jetbrains-mono-latin', 'jetbrains-mono', 'jetbrains-mono-latin-wght-normal.woff2'],
]) {
  fs.copyFileSync(fontsource(pkg, file), path.join(OUT, `${name}.woff2`))
}

for (const file of fs.readdirSync(OUT).sort()) console.log(`${file} ${(fs.statSync(path.join(OUT, file)).size / 1024).toFixed(1)} KB`)
