// node scripts/check_moments.mjs <baseURL> [--pages /,/design-system] [--part layout|behaviour]
// Layout: loads each page at 375, 768, 1280 and 1440 wide, in light and dark, and checks every drawn ERPNext screen ([data-moment]):
// no text in it wraps onto a second line, no value is cut off, and no text renders below 12px, measured from the rendered boxes
// so a scaled screen counts as it shows. An animated moment is checked at the end of each of its steps.
// With / in --pages it also checks the docs home: each stop's screen is a still moment, no player loads, and on paper every still shows.
// Behaviour: plays the moments on /design-system and checks the step player against the cases (a) to (i) below.
// Exits 1 with one line per failure.
import fs from 'node:fs'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright-core'
import core from 'playwright-core/lib/coreBundle'

const WIDTHS = [375, 768, 1280, 1440]
const THEMES = ['light', 'dark']
const MIN_TEXT = 12
// The first moment, and the same moment as a crop twice side by side, light and dark, on /design-system.
const FIRST = 'e-invoice-on-submit'
const PAIR = ['e-invoice-on-submit-crop', 'e-invoice-on-submit-crop-dark']
const ANIMATED = '[data-moment][data-mode="animated"]'
const IRN = 'd08b1f0a908d9187567130829fd2b0e65137c7eb01fc3fb0fb005c95f96d09ad'
const EWAYBILL = '231045218890'

if (!fs.existsSync(core.registry.registry.findExecutable('chromium-headless-shell').executablePath())) {
  throw new Error('Chromium missing: run npx playwright-core install chromium')
}

const args = process.argv.slice(2)
const option = (name) => {
  const at = args.indexOf(name)
  return at === -1 ? undefined : args.splice(at, 2)[1]
}
const pages = (option('--pages') ?? '/,/design-system').split(',')
const part = option('--part')
const [baseURL] = args
if (!baseURL) throw new Error('Usage: node scripts/check_moments.mjs <baseURL> [--pages /,/design-system] [--part layout|behaviour]')

// Runs in the page: returns one line per problem.
function inspect(minText) {
  const problems = []
  const visible = (el) => el.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true })
  const lineBox = (el) => {
    while (el.parentElement && getComputedStyle(el).display === 'inline') el = el.parentElement
    return el
  }
  // Rects of text on one line overlap vertically, whatever the font size of each piece.
  const lineCount = (rects) => {
    const lines = []
    for (const rect of [...rects].filter((r) => r.width > 0.5 && r.height > 0).sort((a, b) => a.top - b.top)) {
      const line = lines.at(-1)
      if (line && rect.top < line.bottom - 1) line.bottom = Math.max(line.bottom, rect.bottom)
      else lines.push({ bottom: rect.bottom })
    }
    return lines.length
  }
  const textRects = (node) => {
    const range = document.createRange()
    range.selectNodeContents(node)
    return [...range.getClientRects()]
  }
  // offsetWidth is the box before zoom and transforms, the bounding box after them; a wide box keeps its rounding small.
  const scale = (el) => {
    while (el.parentElement && el.offsetWidth < 200) el = el.parentElement
    return el.offsetWidth ? el.getBoundingClientRect().width / el.offsetWidth : 1
  }
  const name = (root, el, text) => {
    const where = el.closest('[data-k]')?.dataset.k ?? el.closest('.erp-field, .erp-table-field')?.querySelector('.erp-label, .erp-check-label')?.textContent.replace(/\s*\*$/, '')
    return `[${root.dataset.moment || 'sample'}]${where ? ` ${where}` : ''} "${text.trim().replace(/\s+/g, ' ').slice(0, 48)}"`
  }

  const roots = [...document.querySelectorAll('[data-moment]')].filter(visible)
  if (!roots.length) return ['no moments on the page']
  for (const root of roots) {
    // Text that shares one line box: each block, flex item or grid item with the inline text inside it.
    const groups = new Map()
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT)
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      const parent = node.parentElement
      if (!node.textContent.trim() || parent.closest('script') || !visible(parent)) continue
      const box = lineBox(parent)
      if (!groups.has(box)) groups.set(box, [])
      groups.get(box).push(node)
    }
    for (const [box, nodes] of groups) {
      const text = nodes.map((node) => node.textContent).join('')
      const lines = lineCount(nodes.flatMap(textRects))
      // The step list beside a screen is prose, so only its size counts.
      if (lines > 1 && !box.closest('.ic-moment-steps')) problems.push(`${name(root, box, text)} wraps onto ${lines} lines`)
      for (const node of nodes) {
        const size = parseFloat(getComputedStyle(node.parentElement).fontSize) * scale(box)
        if (size < minText - 0.05) {
          problems.push(`${name(root, box, node.textContent)} renders at ${size.toFixed(1)}px, under ${minText}px`)
          break
        }
      }
    }

    // A value is never cut: an identifier too long for its field shows its short form, which always fits.
    for (const value of root.querySelectorAll('[data-value]')) {
      if (!visible(value)) continue
      const text = value.innerText
      if (lineCount(textRects(value)) > 1) problems.push(`${name(root, value, text)} value wraps`)
      const box = value.getBoundingClientRect()
      // Only a box that clips can cut its own text; one that lets it run out is cut by the first ancestor that clips.
      let cut = getComputedStyle(value).overflowX !== 'visible' && value.scrollWidth > value.clientWidth + 0.5 ? value : null
      for (let el = value.parentElement; !cut && el && el !== root.parentElement; el = el.parentElement) {
        if (getComputedStyle(el).overflowX === 'visible') continue
        const clip = el.getBoundingClientRect()
        if (box.right > clip.right + 0.5 || box.left < clip.left - 0.5 || box.bottom > clip.bottom + 0.5) cut = el
      }
      if (cut) problems.push(`${name(root, value, text)} is cut off${cut === value ? '' : ` by .${cut.classList[0] ?? cut.tagName.toLowerCase()}`}`)
    }
  }
  return problems
}

// Runs in the page: clicks step n of every animated moment, which pauses it on that step's end state.
function showStep(n) {
  for (const moment of document.querySelectorAll('[data-moment][data-mode="animated"]')) moment.querySelector(`.ic-moment-steps > li[data-step="${n}"]`)?.click()
}

const browser = await chromium.launch()
let failures = 0
const fail = (line) => {
  failures++
  console.log(`FAIL ${line}`)
}
const pass = (line) => console.log(`ok   ${line}`)

async function layout() {
  for (const route of pages) {
    for (const theme of THEMES) {
      for (const width of WIDTHS) {
        const context = await browser.newContext({ viewport: { width, height: 900 }, colorScheme: theme })
        await context.addInitScript((value) => localStorage.setItem('vitepress-theme-appearance', value), theme)
        const page = await context.newPage()
        // The debug hook says when the player has started.
        const url = new URL(route, baseURL)
        url.search = 'moment-debug'
        const response = await page.goto(url.href, { waitUntil: 'load' })
        const where = `${route} ${width} ${theme}`
        if (!response || response.status() >= 400) {
          fail(`${where}: the page answered ${response ? response.status() : 'no response'}`)
          await context.close()
          continue
        }
        await page.evaluate(() => document.fonts.ready)
        const dark = await page.evaluate(() => document.documentElement.classList.contains('dark'))
        if (dark !== (theme === 'dark')) fail(`${where}: the page did not switch to ${theme}`)
        const steps = await page.evaluate((selector) => Math.max(0, ...[...document.querySelectorAll(selector)].map((m) => m.querySelectorAll('.ic-moment-steps > li').length)), ANIMATED)
        let problems = []
        if (!steps) problems = await page.evaluate(inspect, MIN_TEXT)
        else if (!(await page.waitForFunction(() => window.__momentDebug, null, { timeout: 5000 }).catch(() => null))) problems = ['the step player did not start']
        else {
          for (let n = 1; n <= steps; n++) {
            await page.evaluate(showStep, n)
            problems.push(...(await page.evaluate(inspect, MIN_TEXT)).map((problem) => `step ${n}: ${problem}`))
          }
        }
        problems.forEach((problem) => fail(`${where}: ${problem}`))
        if (!problems.length) pass(where)
        await context.close()
      }
    }
  }
}

// ---------- Home: each stop of the month shows a still moment ----------

// Runs in the page: one line per stop whose screen is not a still, or per still that is hidden or under 12px.
function homeStills(minText) {
  const problems = []
  const screens = [...document.querySelectorAll('.month-stop .screen')]
  if (!screens.length) return ['no stop screens on the page']
  for (const screen of screens) {
    const stop = screen.closest('[data-stop]')?.dataset.stop
    const still = screen.querySelector('[data-moment][data-mode="still"]')
    if (!still) {
      problems.push(`${stop}: the screen holds no still moment`)
      continue
    }
    const box = still.querySelector('.ic-moment-screen')?.getBoundingClientRect()
    if (!box?.width || !box.height || getComputedStyle(still).display === 'none') problems.push(`${stop}: the still does not show`)
    for (const value of still.querySelectorAll('[data-value]')) {
      if (!value.checkVisibility({ checkVisibilityCSS: true })) continue
      // Zoom and transforms count, as in the layout check.
      let el = value
      while (el.parentElement && el.offsetWidth < 200) el = el.parentElement
      const size = parseFloat(getComputedStyle(value).fontSize) * (el.offsetWidth ? el.getBoundingClientRect().width / el.offsetWidth : 1)
      if (size < minText - 0.05) problems.push(`${stop}: "${value.textContent.trim().slice(0, 40)}" prints at ${size.toFixed(1)}px`)
    }
  }
  if (document.querySelector('[data-moment][data-mode="animated"]')) problems.push('an animated moment is on the page')
  return problems
}

async function home() {
  for (const width of [375, 1280]) {
    const context = await browser.newContext({ viewport: { width, height: 900 }, colorScheme: 'light' })
    const page = await context.newPage()
    const player = []
    page.on('request', (request) => /\/player\.[^/]*\.js/.test(request.url()) && player.push(request.url()))
    const response = await page.goto(new URL('/', baseURL).href, { waitUntil: 'networkidle' })
    if (!response || response.status() >= 400) {
      fail(`home ${width}: the page answered ${response ? response.status() : 'no response'}`)
      await context.close()
      continue
    }
    await page.evaluate(() => document.fonts.ready)
    const problems = (await page.evaluate(homeStills, MIN_TEXT)).map((problem) => `home ${width}: ${problem}`)
    if (player.length) problems.push(`home ${width}: the step player loads`)
    // Paper: the stills print, and their values stay readable.
    await page.emulateMedia({ media: 'print' })
    problems.push(...(await page.evaluate(homeStills, MIN_TEXT)).map((problem) => `home ${width} print: ${problem}`))
    problems.forEach(fail)
    if (!problems.length) pass(`home ${width}, screen and print`)
    await context.close()
  }
}

// ---------- Behaviour: the step player on /design-system ----------

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

async function open(options = {}, search = '') {
  const { route, waitUntil = 'load', ...contextOptions } = options
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 }, colorScheme: 'light', ...contextOptions })
  await context.addInitScript(() => localStorage.setItem('vitepress-theme-appearance', 'light'))
  if (route) await context.route(...route)
  const page = await context.newPage()
  const response = await page.goto(new URL(`/design-system${search}`, baseURL).href, { waitUntil })
  if (!response || response.status() >= 400) throw new Error(`/design-system answered ${response ? response.status() : 'no response'}`)
  return { context, page }
}

// Runs in the page: puts a moment in the middle of the screen.
function centre(id) {
  const moment = document.querySelector(`[data-moment="${id}"]`)
  if (!moment) return false
  moment.scrollIntoView({ block: 'center' })
  return true
}

// Runs in the page: the ring's box against the box of the part it names, both as drawn.
// The ring sits 3px out from its target and is 2px wide, so each edge is 5px out at the screen's zoom.
function ringFit(id) {
  const moment = document.querySelector(`[data-moment="${id}"]`)
  const ring = moment?.querySelector('[data-moment-ring]')
  if (!ring || !ring.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true })) return null
  const target = moment.querySelector(`[data-k="${ring.dataset.target}"]`)
  if (!target) return { k: ring.dataset.target, error: 'names no part' }
  // A target that is hiding, or in a dialog or menu that is closing, has moved away on purpose; the ring leaves it for the next one.
  if (!target.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true }) || target.closest('.erp-dialog-layer:not([data-open]), .erp-menu:not([data-open])')) return null
  const zoom = parseFloat(getComputedStyle(moment.querySelector('.ic-moment-canvas')).zoom) || 1
  const r = ring.getBoundingClientRect()
  const t = target.getBoundingClientRect()
  const gap = 5 * zoom
  const contains = r.left <= t.left + 2 && r.top <= t.top + 2 && r.right >= t.right - 2 && r.bottom >= t.bottom - 2
  const off = Math.max(Math.abs(r.left - (t.left - gap)), Math.abs(r.top - (t.top - gap)), Math.abs(r.right - (t.right + gap)), Math.abs(r.bottom - (t.bottom + gap)))
  return { k: ring.dataset.target, contains, off: Number(off.toFixed(2)), box: [r.x, r.y, r.width, r.height].map((n) => n.toFixed(1)).join(',') }
}

// The ring once it has stood still for two looks 150ms apart.
async function settledRing(page, id, timeout) {
  const start = Date.now()
  let last = null
  while (Date.now() - start < timeout) {
    const fit = await page.evaluate(ringFit, id)
    if (fit && last && fit.box === last.box && fit.k === last.k) return fit
    last = fit
    await sleep(150)
  }
  return null
}

// Runs in the page: waits until the vehicle number is partly typed, or the ring is partway through a move,
// presses pause in that frame, then watches the typed text and the ring's box for a second.
async function pauseWhen([id, when]) {
  const moment = document.querySelector(`[data-moment="${id}"]`)
  const ring = moment?.querySelector('[data-moment-ring]')
  const value = moment?.querySelector('[data-k="vehicle"] [data-value]')
  if (!ring || !value) return { error: 'the moment has no ring or no vehicle number' }
  const frame = () => new Promise(requestAnimationFrame)
  // A move lasts 600ms and slows to its end, so early in it the ring still has a long way to go.
  const caught = when === 'typing'
    ? () => value.hasAttribute('data-typing') && value.textContent.length >= 3 && value.textContent.length <= 7
    : () => ring.getAnimations().some((animation) => animation.transitionProperty === 'translate' && animation.currentTime > 80 && animation.currentTime < 300)
  const start = performance.now()
  while (!caught()) {
    await frame()
    if (performance.now() - start > 20000) return { error: `in 20s the moment was never caught ${when === 'typing' ? 'typing' : 'with the ring moving'}` }
  }
  const typed = value.textContent
  const before = ring.getBoundingClientRect()
  const pause = moment.querySelector('[data-moment-pause]')
  pause.click()
  const result = { state: moment.dataset.playing, label: pause.getAttribute('aria-label'), typed, changed: null, drift: 0 }
  const paused = performance.now()
  while (performance.now() - paused < 1000) {
    if (value.textContent !== typed) result.changed ??= value.textContent
    const now = ring.getBoundingClientRect()
    result.drift = Math.max(result.drift, ...['left', 'top', 'right', 'bottom'].map((side) => Math.abs(now[side] - before[side])))
    await frame()
  }
  result.drift = Number(result.drift.toFixed(2))
  return result
}

// Runs in the page: waits for the ring to move, then in the same frame turns dark on.
async function whenRingMoves([id, action]) {
  const moment = document.querySelector(`[data-moment="${id}"]`)
  const ring = moment?.querySelector('[data-moment-ring]')
  if (!ring) return { error: 'the moment has no ring' }
  const box = () => Object.values(ring.getBoundingClientRect().toJSON()).map((n) => n.toFixed(2)).join(',')
  const frame = () => new Promise(requestAnimationFrame)
  let last = box()
  const start = performance.now()
  for (;;) {
    await frame()
    const now = box()
    if (now !== last && ring.checkVisibility({ checkOpacity: true })) break
    last = now
    if (performance.now() - start > 20000) return { error: 'the ring never moved in 20s' }
  }
  if (action === 'dark') document.documentElement.classList.add('dark')
  return {}
}

const cases = {
  // (a) Two animated moments in view: at most one plays, and one does.
  async a() {
    const { context, page } = await open()
    try {
      if (!(await page.evaluate(centre, PAIR[0]))) return 'the crop pair is not on the page'
      await sleep(1500)
      const inView = await page.evaluate((ids) => ids.filter((id) => {
        const r = document.querySelector(`[data-moment="${id}"] .ic-moment-screen`)?.getBoundingClientRect()
        return r && r.top >= 0 && r.bottom <= innerHeight
      }).length, PAIR)
      if (inView < 2) return `only ${inView} of the crop pair is wholly in view at 1280x900`
      const playing = () => page.evaluate((selector) => [...document.querySelectorAll(selector)].filter((m) => m.dataset.playing === 'true').map((m) => m.dataset.moment), ANIMATED)
      for (let look = 0; look < 10; look++) {
        const now = await playing()
        if (now.length > 1) return `${now.join(' and ')} play at once`
        if (!now.length) return 'no moment plays'
        await sleep(200)
      }
      // And all down the page, wherever it stops.
      const height = await page.evaluate(() => document.documentElement.scrollHeight)
      for (let y = 0; y < height; y += 450) {
        await page.evaluate((top) => scrollTo(0, top), y)
        await sleep(400)
        const now = await playing()
        if (now.length > 1) return `${now.join(' and ')} play at once with the page scrolled to ${y}px`
      }
      return null
    } finally {
      await context.close()
    }
  },

  // (b) Pause sets data-playing="false" and keeps the frame: caught typing, the part typed stays; caught moving, the ring stays within 2px for a second.
  // Play then starts the step again from its start.
  async b() {
    const { context, page } = await open()
    try {
      await page.evaluate(centre, FIRST)
      const typing = await page.evaluate(pauseWhen, [FIRST, 'typing'])
      if (typing.error) return typing.error
      if (typing.state !== 'false') return `after pause, data-playing is ${typing.state}`
      if (typing.label !== 'Play') return `after pause, the button is labelled ${typing.label}`
      if (typing.changed !== null) return `paused on "${typing.typed}", the vehicle number became "${typing.changed}"`
      await page.click(`[data-moment="${FIRST}"] [data-moment-pause]`)
      const restarted = (id) => document.querySelector(`[data-moment="${id}"] [data-k="vehicle"] [data-value]`)?.textContent === ''
      if (!(await page.waitForFunction(restarted, FIRST, { timeout: 2000 }).catch(() => null))) return 'after Play, step 1 did not start again from its start'
      const moving = await page.evaluate(pauseWhen, [FIRST, 'travel'])
      if (moving.error) return moving.error
      if (moving.drift > 2) return `paused while the ring moved, it went on ${moving.drift}px in the next second`
      return null
    } finally {
      await context.close()
    }
  },

  // (c) With reduced motion, no cursor shows, the ring moves only while it is hidden, and the form never fades out.
  async c() {
    const { context, page } = await open({ reducedMotion: 'reduce' })
    try {
      await page.evaluate(centre, FIRST)
      const result = await page.evaluate(async (id) => {
        const moment = document.querySelector(`[data-moment="${id}"]`)
        const ring = moment?.querySelector('[data-moment-ring]')
        const cursor = moment?.querySelector('[data-moment-cursor]')
        const canvas = moment?.querySelector('.ic-moment-canvas')
        if (!ring || !cursor) return { error: 'the moment has no ring or cursor' }
        const shows = (el) => el.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true })
        const box = () => Object.values(ring.getBoundingClientRect().toJSON()).map((n) => n.toFixed(2)).join(',')
        const frame = () => new Promise(requestAnimationFrame)
        const steps = new Set()
        let cursorFrames = 0
        let jumps = 0
        let ringFrames = 0
        let playing = false
        let last = null
        let faded = 1
        const start = performance.now()
        while (performance.now() - start < 9000) {
          await frame()
          playing ||= moment.dataset.playing === 'true'
          if (playing) faded = Math.min(faded, parseFloat(getComputedStyle(canvas).opacity))
          steps.add(moment.querySelector('.ic-moment-steps > li[aria-current]')?.dataset.step)
          if (shows(cursor)) cursorFrames++
          const now = shows(ring) ? box() : null
          if (now) ringFrames++
          if (now && last && now !== last) jumps++
          last = now
        }
        return { playing, steps: steps.size, cursorFrames, jumps, ringFrames, faded }
      }, FIRST)
      if (result.error) return result.error
      if (!result.playing) return 'the moment never played'
      if (result.cursorFrames) return `the cursor showed in ${result.cursorFrames} frames`
      if (result.jumps) return `the ring moved while visible ${result.jumps} times`
      if (!result.ringFrames) return 'the ring never showed'
      if (result.steps < 2) return 'the steps never changed in 9s'
      if (result.faded < 0.99) return `the whole form faded to ${result.faded.toFixed(2)} between steps`
      return null
    } finally {
      await context.close()
    }
  },

  // (d) Without scripts, the first moment shows its end state: the IRN, the e-Waybill number and the submitted invoice, no dialog.
  // ERPNext hides e-Waybill Status once the e-Waybill number is set, so the status that shows is the invoice's own, Unpaid.
  async d() {
    const { context, page } = await open({ javaScriptEnabled: false })
    try {
      const text = await page.evaluate((id) => {
        const screen = document.querySelector(`[data-moment="${id}"] .ic-moment-screen`)
        if (!screen) return null
        const parts = []
        const walker = document.createTreeWalker(screen, NodeFilter.SHOW_TEXT)
        for (let node = walker.nextNode(); node; node = walker.nextNode()) {
          if (node.textContent.trim() && node.parentElement.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true })) parts.push(node.textContent.trim())
        }
        return parts.join(' | ')
      }, FIRST)
      if (text === null) return `no ${FIRST} moment on the page`
      const short = `${IRN.slice(0, 12)}…${IRN.slice(-12)}`
      const missing = [[IRN, 'the IRN'], [EWAYBILL, 'the e-Waybill number'], ['Unpaid', 'the status Unpaid']].filter(([needle]) => !text.includes(needle) && !(needle === IRN && text.includes(short)))
      if (missing.length) return `without scripts it does not show ${missing.map(([, what]) => what).join(', ')}: ${text}`
      const extra = ['Draft', 'Not Saved', 'Permanently Submit', 'Confirm'].filter((needle) => text.includes(needle))
      if (extra.length) return `without scripts it shows ${extra.join(', ')}, which are not the end state`
      return null
    } finally {
      await context.close()
    }
  },

  // (e) Inter arrives while the moment plays, with the ring on a button sized by its text: once Inter loads, the ring frames its target within 2px, every time it settles.
  async e() {
    let release
    const held = new Promise((resolve) => (release = resolve))
    // Inter's fallback has Inter's metrics, so Inter itself moves Submit under 1px; a wider face in its place moves it enough to show a ring left behind.
    const late = async (route) => {
      await held
      await route.fulfill({ path: fileURLToPath(new URL('../shared/fonts/jetbrains-mono-latin.woff2', import.meta.url)), contentType: 'font/woff2' }).catch(() => {})
    }
    // The load event waits for fonts, so the page is taken as soon as its HTML is in.
    const { context, page } = await open({ route: [/inter-latin[^/]*\.woff2/, late], waitUntil: 'domcontentloaded' })
    try {
      await page.evaluate(centre, FIRST)
      // The Inter face for plain Latin text; document.fonts.check() already says true while it loads.
      const interIn = () => [...document.fonts].some((face) => face.family.replace(/"/g, '') === 'Inter' && /U\+20-7E/i.test(face.unicodeRange) && face.status === 'loaded')
      if (!(await page.waitForFunction((id) => document.querySelector(`[data-moment="${id}"]`)?.dataset.playing === 'true', FIRST, { timeout: 10000 }).catch(() => null))) return 'the moment never played'
      if (await page.evaluate(interIn)) return 'Inter was in before the moment played, so this proves nothing'
      // Submit is as wide as its text, so a ring measured before the late face is off once it is in.
      const onSubmit = (id) => document.querySelector(`[data-moment="${id}"] [data-moment-ring][data-shown]`)?.dataset.target === 'submit'
      if (!(await page.waitForFunction(onSubmit, FIRST, { timeout: 15000 }).catch(() => null))) return 'the ring never framed Submit'
      if (await page.evaluate(interIn)) return 'Inter was in before the ring framed Submit, so this proves nothing'
      release()
      if (!(await page.waitForFunction(interIn, null, { timeout: 10000 }).catch(() => null))) return 'Inter never loaded'
      await page.evaluate(() => document.fonts.ready)
      const seen = new Set()
      const start = Date.now()
      while (Date.now() - start < 16000) {
        const fit = await settledRing(page, FIRST, 4000)
        if (fit) {
          if (fit.error) return `the ring's target ${fit.k} ${fit.error}`
          if (!fit.contains || fit.off > 2) return `after Inter loaded, the ring is ${fit.off}px off ${fit.k}`
          seen.add(fit.k)
        }
        await sleep(300)
      }
      if (seen.size < 2) return `the ring settled on ${seen.size} target in 16s`
      return null
    } finally {
      release()
      await context.close()
    }
  },

  // (f) Hidden for 3s and back: nothing from before the hide runs, and the moment plays from the start of the step it was on.
  async f() {
    const { context, page } = await open({}, '?moment-debug')
    try {
      await page.evaluate(centre, FIRST)
      if (!(await page.waitForFunction(() => window.__momentDebug, null, { timeout: 5000 }).catch(() => null))) return 'no window.__momentDebug with ?moment-debug'
      // The confirm dialog opens in step 2.
      const dialog = (id) => document.querySelector(`[data-moment="${id}"] .erp-dialog-layer[data-open]`)
      if (!(await page.waitForFunction(dialog, FIRST, { timeout: 20000 }).catch(() => null))) return 'the dialog never opened'
      const before = await page.evaluate((id) => {
        const moment = document.querySelector(`[data-moment="${id}"]`)
        window.__hide = (hidden) => {
          Object.defineProperty(document, 'visibilityState', { value: hidden ? 'hidden' : 'visible', configurable: true })
          Object.defineProperty(document, 'hidden', { value: hidden, configurable: true })
          document.dispatchEvent(new Event('visibilitychange'))
        }
        window.__hide(true)
        return {
          step: moment.querySelector('.ic-moment-steps > li[aria-current]')?.dataset.step,
          html: moment.querySelector('.ic-moment-canvas').outerHTML,
          timers: window.__momentDebug.timers(),
          playing: window.__momentDebug.playing(),
        }
      }, FIRST)
      if (before.timers) return `${before.timers} timers left once hidden`
      if (before.playing) return `${before.playing} still plays once hidden`
      await sleep(3000)
      const hidden = await page.evaluate((id) => ({
        html: document.querySelector(`[data-moment="${id}"] .ic-moment-canvas`).outerHTML,
        timers: window.__momentDebug.timers(),
      }), FIRST)
      if (hidden.timers) return `${hidden.timers} timers after 3s hidden`
      if (hidden.html !== before.html) return 'the screen changed while the page was hidden'
      await page.evaluate(() => window.__hide(false))
      await sleep(500)
      const after = await page.evaluate((id) => {
        const moment = document.querySelector(`[data-moment="${id}"]`)
        return {
          step: moment.querySelector('.ic-moment-steps > li[aria-current]')?.dataset.step,
          dialog: !!moment.querySelector('.erp-dialog-layer[data-open]'),
          vehicle: moment.querySelector('[data-k="vehicle"] [data-value]')?.textContent.trim(),
          playing: window.__momentDebug.playing(),
          timers: window.__momentDebug.timers(),
        }
      }, FIRST)
      if (after.playing !== FIRST) return `back in view, playing() is ${after.playing}`
      if (after.step !== before.step) return `hidden on step ${before.step}, back on step ${after.step}`
      if (after.dialog || after.vehicle !== 'GJ05BX4821') return 'back in view, the screen is not at the start of step 2'
      if (!after.timers) return 'back in view, nothing is scheduled'
      if (!(await page.waitForFunction(dialog, FIRST, { timeout: 5000 }).catch(() => null))) return 'step 2 did not play again'
      return null
    } finally {
      await context.close()
    }
  },

  // (g) Dark turned on mid-play: once the action ends, the ring is on its target and the window wears ERPNext's dark colours.
  async g() {
    const { context, page } = await open()
    try {
      await page.evaluate(centre, FIRST)
      const moved = await page.evaluate(whenRingMoves, [FIRST, 'dark'])
      if (moved.error) return moved.error
      await sleep(700)
      const fit = await settledRing(page, FIRST, 5000)
      if (!fit) return 'the ring did not settle after dark turned on'
      if (fit.error) return `the ring's target ${fit.k} ${fit.error}`
      if (!fit.contains || fit.off > 2) return `in dark the ring is ${fit.off}px off ${fit.k}`
      const colours = await page.evaluate((id) => {
        const win = document.querySelector(`[data-moment="${id}"] .erp-window`)
        const probe = document.createElement('div')
        probe.style.color = getComputedStyle(win).getPropertyValue('--erp-bg')
        document.body.append(probe)
        const expected = getComputedStyle(probe).color
        probe.remove()
        return { expected, actual: getComputedStyle(win).backgroundColor, dark: document.documentElement.classList.contains('dark') }
      }, FIRST)
      if (!colours.dark) return 'html lost its dark class'
      if (colours.actual !== colours.expected || colours.expected !== 'rgb(23, 23, 23)') return `in dark the window is ${colours.actual}, --erp-bg is ${colours.expected}`
      return null
    } finally {
      await context.close()
    }
  },
}

// (h) A step jumps by keyboard: Tab reaches each step's button with a visible focus ring, and Enter or Space shows that step's end state.
cases.h = async () => {
  const { context, page } = await open()
  try {
    await page.evaluate(centre, FIRST)
    if (!(await page.waitForFunction((id) => document.querySelector(`[data-moment="${id}"]`)?.dataset.playing === 'true', FIRST, { timeout: 8000 }).catch(() => null))) return 'the moment never played'
    const step = (n) => `[data-moment="${FIRST}"] li[data-step="${n}"] .ic-moment-step`
    if (!(await page.$(step(1)))) return 'the steps have no buttons'
    await page.focus(step(1))
    await page.keyboard.press('Tab')
    const state = () => page.evaluate(([id, selector]) => {
      const moment = document.querySelector(`[data-moment="${id}"]`)
      const button = document.querySelector(selector)
      const focus = getComputedStyle(button)
      return {
        focused: document.activeElement === button,
        ring: focus.outlineStyle !== 'none' && parseFloat(focus.outlineWidth) >= 2,
        playing: moment.dataset.playing,
        step: moment.querySelector('.ic-moment-steps > li[aria-current]')?.dataset.step,
        dialog: !!moment.querySelector('.erp-dialog-layer[data-open]'),
        vehicle: moment.querySelector('[data-k="vehicle"] [data-value]')?.textContent.trim(),
      }
    }, [FIRST, selector])
    let selector = step(2)
    let now = await state()
    if (!now.focused) return 'Tab from step 1 does not reach step 2'
    if (!now.ring) return 'a focused step shows no focus ring'
    await page.keyboard.press('Enter')
    now = await state()
    if (now.playing !== 'false' || now.step !== '2' || !now.dialog) return `Enter on step 2 shows step ${now.step}, playing ${now.playing}, dialog ${now.dialog}`
    await page.keyboard.press('Shift+Tab')
    selector = step(1)
    await page.keyboard.press('Space')
    now = await state()
    if (!now.focused || now.step !== '1' || now.dialog || now.vehicle !== 'GJ05BX4821') return `Space on step 1 shows step ${now.step}, dialog ${now.dialog}, vehicle ${now.vehicle}`
    return null
  } finally {
    await context.close()
  }
}

// (i) A paused moment hands over at once, with no scroll: with the crop pair wholly in view, pausing the one that plays plays the other;
// and a moment played from a sliver of it while another is wholly in view, then paused, hands back to that one.
cases.i = async () => {
  const playing = (page) => page.evaluate((selector) => [...document.querySelectorAll(selector)].filter((m) => m.dataset.playing === 'true').map((m) => m.dataset.moment), ANIMATED)
  // A click from the page itself, so nothing scrolls the button into view; a scroll would let the player choose again anyway.
  const press = (page, id) => page.evaluate((moment) => {
    const before = scrollY
    document.querySelector(`[data-moment="${moment}"] [data-moment-pause]`).click()
    return scrollY === before
  }, id)
  const isPlaying = (id) => document.querySelector(`[data-moment="${id}"]`)?.dataset.playing === 'true'

  let { context, page } = await open()
  try {
    await page.evaluate(centre, PAIR[0])
    if (!(await page.waitForFunction((ids) => ids.some((id) => document.querySelector(`[data-moment="${id}"]`)?.dataset.playing === 'true'), PAIR, { timeout: 8000 }).catch(() => null))) return 'neither of the crop pair plays'
    const [first] = await playing(page)
    const other = PAIR.find((id) => id !== first)
    if (!(await press(page, first))) return 'pressing pause scrolled the page'
    await sleep(1000)
    const now = await playing(page)
    if (now.includes(first)) return `the paused ${first} plays again`
    if (!now.includes(other)) return `with the crop pair in view, pausing ${first} leaves ${now.length ? now.join(' and ') : 'nothing'} playing, not ${other}`
  } finally {
    await context.close()
  }

  ;({ context, page } = await open({ viewport: { width: 1280, height: 1500 } }))
  try {
    await page.evaluate(centre, FIRST)
    if (!(await page.waitForFunction(isPlaying, FIRST, { timeout: 8000 }).catch(() => null))) return 'the moment never played'
    await press(page, FIRST)
    const sliver = await page.evaluate(([id, pair]) => {
      const first = document.querySelector(`[data-moment="${id}"] .ic-moment-screen`)
      const last = document.querySelector(`[data-moment="${pair}"] .ic-moment-screen`)
      scrollTo(0, scrollY + last.getBoundingClientRect().bottom - innerHeight + 8)
      const r = first.getBoundingClientRect()
      return Math.max(0, Math.min(r.bottom, innerHeight) - Math.max(r.top, 0))
    }, [FIRST, PAIR[1]])
    if (!sliver) return 'the setup left none of the paused moment on screen, so it proves nothing'
    await sleep(1500)
    let now = await playing(page)
    if (now.includes(FIRST)) return 'the paused moment plays again after a scroll'
    if (!now.length) return `with ${sliver.toFixed(0)}px of the paused moment on screen, no other moment plays`
    if (!(await press(page, FIRST))) return 'pressing play scrolled the page'
    await sleep(500)
    now = await playing(page)
    if (now.join() !== FIRST) return `Play on ${sliver.toFixed(0)}px of ${FIRST} leaves ${now.length ? now.join(' and ') : 'nothing'} playing`
    if (!(await press(page, FIRST))) return 'pressing pause scrolled the page'
    await sleep(1000)
    now = await playing(page)
    if (now.includes(FIRST)) return 'the paused moment plays again'
    if (!now.length) return 'paused again, the moment hands over to none of the crop pair until a scroll'
    return null
  } finally {
    await context.close()
  }
}

async function behaviour() {
  for (const [key, run] of Object.entries(cases)) {
    const problem = await run().catch((error) => error.message.split('\n')[0])
    if (problem) fail(`behaviour (${key}): ${problem}`)
    else pass(`behaviour (${key})`)
  }
}

try {
  if (part !== 'behaviour') await layout()
  if (part !== 'behaviour' && pages.includes('/')) await home()
  if (part !== 'layout') await behaviour()
} finally {
  await browser.close()
}
process.exit(failures ? 1 : 0)
