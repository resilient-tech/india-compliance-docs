// Plain JavaScript with no imports, so only a page with an animated moment loads it; the markup is the end state, the script says how to get there.

// DESIGN.md's durations; the CSS in erp.css animates each change over the same time.
const CURSOR_MS = 700
const PRESS_MS = 120
const TYPE_MS = 70
const RING_MS = 600
const FADE_MS = 300
// With less motion, the parts that change fade over this time (erp.css), and each step's end state stays HOLD_MS.
const GENTLE_MS = 200
const HOLD_MS = 3000
// The moment most in view plays once this much of it, or of the screen, shows.
const IN_VIEW = 0.6
const STOP = Symbol('stop')

export function startMoments(root = document) {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)')
  const moments = [...root.querySelectorAll('[data-moment][data-mode="animated"]')].map(prepare).filter(Boolean)
  const undo = []
  const listen = (target, type, fn) => {
    target.addEventListener(type, fn)
    undo.push(() => target.removeEventListener(type, fn))
  }

  const scored = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        const m = moments.find((each) => each.screen === entry.target)
        const tall = Math.min(entry.boundingClientRect.height, entry.rootBounds?.height ?? innerHeight)
        m.score = entry.isIntersecting && tall > 0 ? entry.intersectionRect.height / tall : 0
        if (!m.score) m.pinned = false
      }
      choose()
    },
    { threshold: Array.from({ length: 11 }, (_, i) => i / 10) },
  )
  const resized = new ResizeObserver((entries) => entries.forEach((entry) => remeasure(moments.find((m) => m.screen === entry.target))))
  for (const m of moments) {
    m.buttons.forEach((button) => (button.disabled = false))
    scored.observe(m.screen)
    resized.observe(m.screen)
    listen(m.pause, 'click', () => togglePause(m))
    listen(m.list, 'click', (event) => {
      const item = event.target.closest('li[data-step]')
      if (item) showStep(m, Number(item.dataset.step))
    })
  }
  listen(document, 'visibilitychange', choose)
  listen(reduce, 'change', () => {
    const current = moments.find(isPlaying)
    if (current) {
      halt(current)
      play(current)
    }
  })
  // A web font that arrives late moves text, so the ring and the cursor find their targets again.
  let alive = true
  document.fonts.ready.then(() => alive && moments.forEach(remeasure))
  listen(document.fonts, 'loadingdone', () => moments.forEach(remeasure))

  const debug = new URLSearchParams(location.search).has('moment-debug') && {
    timers: () => moments.reduce((count, m) => count + m.timers.size, 0),
    playing: () => moments.find(isPlaying)?.id ?? null,
  }
  if (debug) window.__momentDebug = debug

  // One moment plays: the one most in view that its reader has not paused; a moment the reader pressed play on comes first.
  function choose() {
    let best = null
    if (document.visibilityState !== 'hidden') {
      for (const m of moments) {
        if (m.userPaused) continue
        if (m.pinned && m.score > 0) {
          best = m
          break
        }
        if (m.score >= IN_VIEW && (!best || m.score > best.score)) best = m
      }
    }
    const current = moments.find(isPlaying)
    if (current === best) return
    if (current) halt(current)
    if (best) play(best)
  }

  function togglePause(m) {
    if (isPlaying(m)) {
      // A paused moment gives up its claim, so another in view plays at once.
      m.userPaused = true
      m.pinned = false
      halt(m)
    } else {
      m.userPaused = false
      moments.forEach((each) => (each.pinned = each === m))
    }
    choose()
  }

  // A step clicked in the list pauses the moment on that step's end state; play goes on from the next step.
  function showStep(m, n) {
    m.userPaused = true
    m.pinned = false
    cancel(m)
    takeOver(m)
    jump(m, stepEnd(m, n))
    m.canvas.removeAttribute('data-fade')
    m.resume = stepEnd(m, n)
    setPlaying(m, false)
    choose()
  }

  async function play(m) {
    const token = ++m.run
    takeOver(m)
    setPlaying(m, true)
    try {
      await (reduce.matches ? playGently(m, token) : playActions(m, token))
    } catch (error) {
      if (error !== STOP) throw error
    }
  }

  async function playActions(m, token) {
    let from = m.resume
    for (;;) {
      await arrive(m, from, token)
      for (let i = from; i < m.script.length; i++) {
        m.at = i
        m.shown = null
        await act(m, m.script[i], token)
        m.shown = i + 1
      }
      from = 0
    }
  }

  // With less motion: each step's end state in turn; the form stays, the parts that change fade, and the ring moves only while hidden.
  async function playGently(m, token) {
    // A frozen frame fades on to the values it was heading for, so the ring hides before it moves.
    thaw(m)
    let n = stepAt(m, m.resume)
    // Play pressed on a step's end state goes on to the next step.
    if (m.resume === m.shown && stepEnd(m, n) === m.shown) n = n >= m.steps ? 1 : n + 1
    for (;;) {
      const end = stepEnd(m, n)
      if (m.shown !== end) {
        m.ring.removeAttribute('data-shown')
        await sleep(m, GENTLE_MS, token)
        settle(m, end)
      }
      m.at = end - 1
      await sleep(m, HOLD_MS, token)
      n = n >= m.steps ? 1 : n + 1
    }
  }

  // Fades to the state after action i, unless the screen shows it already.
  async function arrive(m, i, token) {
    if (m.shown === i) return
    m.canvas.setAttribute('data-fade', '')
    await sleep(m, FADE_MS, token)
    jump(m, i)
    m.canvas.removeAttribute('data-fade')
  }

  // Stops a moment on the frame it shows; play fades from that frame to the start of its step and plays the step again.
  function halt(m) {
    cancel(m)
    freeze(m)
    m.canvas.removeAttribute('data-fade')
    m.resume = m.starts[m.step - 1] ?? 0
    setPlaying(m, false)
  }

  function stop() {
    alive = false
    undo.forEach((fn) => fn())
    scored.disconnect()
    resized.disconnect()
    for (const m of moments) {
      cancel(m)
      jump(m, m.script.length)
      m.canvas.removeAttribute('data-fade')
      m.ring.hidden = true
      m.cursor.hidden = true
      m.buttons.forEach((button) => (button.disabled = true))
      m.el.removeAttribute('data-playing')
      m.items.forEach((item, i) => (i === m.items.length - 1 ? item.setAttribute('aria-current', 'step') : item.removeAttribute('aria-current')))
    }
    if (debug && window.__momentDebug === debug) delete window.__momentDebug
  }

  return stop
}

function prepare(el) {
  let script
  try {
    script = JSON.parse(el.querySelector(':scope > script[data-moment-script]')?.textContent ?? '')
  } catch {
    return null
  }
  const m = {
    el,
    id: el.dataset.moment,
    script,
    screen: el.querySelector('.ic-moment-screen'),
    canvas: el.querySelector('.ic-moment-canvas'),
    ring: el.querySelector('[data-moment-ring]'),
    cursor: el.querySelector('[data-moment-cursor]'),
    pause: el.querySelector('[data-moment-pause]'),
    list: el.querySelector('.ic-moment-steps'),
    items: [...el.querySelectorAll('.ic-moment-steps > li[data-step]')],
    buttons: [...el.querySelectorAll('.ic-moment-steps .ic-moment-step')],
    starts: [],
    typed: new Map(),
    swaps: new Map(),
    frozen: new Map(),
    timers: new Set(),
    run: 0,
    step: 1,
    at: -1,
    // The markup shows the end state: the state after the last action.
    shown: Array.isArray(script) ? script.length : 0,
    resume: 0,
    score: 0,
    userPaused: false,
    pinned: false,
    ringOn: null,
    cursorOn: null,
    cursorAt: null,
  }
  if (!Array.isArray(script) || !script.length || !m.screen || !m.canvas || !m.ring || !m.cursor || !m.pause || !m.list) return null
  script.forEach((action, i) => action.do === 'step' && (m.starts[action.n - 1] = i))
  m.steps = Math.max(1, m.starts.length)
  // A typed value ends as the markup has it, which may hold more than plain text, such as an identifier's two forms.
  for (const action of script) if (action.do === 'type' && valueOf(m, action.into)) m.typed.set(action.into, valueOf(m, action.into).innerHTML)
  return m
}

const isPlaying = (m) => m.el.dataset.playing === 'true'
const part = (m, k) => m.canvas.querySelector(`[data-k="${CSS.escape(k)}"]`)
const whole = (m, k) => m.canvas.querySelector(`[data-part="${CSS.escape(k)}"]`) ?? part(m, k)
const valueOf = (m, k) => {
  const target = part(m, k)
  return target?.querySelector('[data-value]') ?? target
}
const stepEnd = (m, n) => m.starts[n] ?? m.script.length
const stepAt = (m, i) => {
  let n = 1
  m.starts.forEach((start, index) => start <= i && (n = index + 1))
  return n
}

function sleep(m, ms, token) {
  return new Promise((resolve, reject) => {
    const timer = { reject }
    timer.id = setTimeout(() => {
      m.timers.delete(timer)
      if (token === m.run) resolve()
      else reject(STOP)
    }, ms)
    m.timers.add(timer)
  })
}

function cancel(m) {
  m.run++
  for (const timer of m.timers) {
    clearTimeout(timer.id)
    timer.reject(STOP)
  }
  m.timers.clear()
}

function takeOver(m) {
  m.ring.hidden = false
  m.cursor.hidden = false
}

function setPlaying(m, on) {
  m.el.dataset.playing = on ? 'true' : 'false'
  m.pause.setAttribute('aria-label', on ? 'Pause' : 'Play')
}

// A box in the canvas's own pixels: getBoundingClientRect includes the screen's zoom, offsetWidth does not.
function box(m, el) {
  const canvas = m.canvas.getBoundingClientRect()
  const scale = canvas.width / m.canvas.offsetWidth || 1
  const r = el.getBoundingClientRect()
  return { x: (r.left - canvas.left) / scale, y: (r.top - canvas.top) / scale, w: r.width / scale, h: r.height / scale }
}

// The ring sits 3px out from its target and is 2px wide.
function placeRing(m, k, snap) {
  const target = part(m, k)
  if (!target) return
  const b = box(m, target)
  m.ring.toggleAttribute('data-snap', snap)
  m.ring.style.translate = `${b.x - 5}px ${b.y - 5}px`
  m.ring.style.width = `${b.w + 10}px`
  m.ring.style.height = `${b.h + 10}px`
  if (snap) {
    void m.ring.offsetWidth
    m.ring.removeAttribute('data-snap')
  }
  m.ring.dataset.target = k
  m.ringOn = k
}

// The cursor clicks a button near its middle, and a field past its text, so it never covers what is typed.
function cursorPoint(m, k) {
  const target = part(m, k)
  if (!target) return null
  const b = box(m, target)
  return [b.x + b.w * (b.w > 120 ? 0.72 : 0.6), b.y + b.h * 0.62]
}

function restPoint(m) {
  const b = box(m, m.canvas)
  return [b.w * 0.88, b.h * 0.92]
}

// The arrow's tip is 4px in from the corner of its box.
function placeCursor(m, point, snap) {
  if (snap) m.cursor.style.transition = 'none'
  m.cursor.style.translate = `${point[0] - 4}px ${point[1] - 4}px`
  m.cursorAt = point
  if (snap) {
    void m.cursor.offsetWidth
    m.cursor.style.transition = ''
  }
}

// The result takes the reader's eye, so the cursor drifts away and fades.
function cursorAway(m) {
  m.cursor.removeAttribute('data-shown')
  m.cursorOn = null
  placeCursor(m, restPoint(m), false)
}

function remeasure(m) {
  if (!m || !m.el.hasAttribute('data-playing')) return
  // A frozen ring or cursor stays where the reader paused it.
  if (m.ringOn && !m.frozen.has(m.ring)) placeRing(m, m.ringOn, true)
  if (m.cursorOn && !m.frozen.has(m.cursor)) {
    const point = cursorPoint(m, m.cursorOn)
    if (point) placeCursor(m, point, true)
  }
}

function setSwap(m, k, index) {
  const target = part(m, k)
  if (!target) return
  const looks = [...target.children]
  const now = Math.min(index, looks.length - 1)
  looks.forEach((look, i) => look.setAttribute('data-swap', i < now ? 'past' : i > now ? 'next' : 'now'))
  m.swaps.set(k, now)
}

function placeMenu(m, menu, at) {
  const button = part(m, at)
  if (!button || button.contains(menu)) return
  const b = box(m, button)
  menu.style.left = `${b.x}px`
  menu.style.top = `${b.y + b.h + 6}px`
}

// Pause keeps the frame as drawn: each change in flight holds its current value inline until thaw.
function freeze(m) {
  const held = m.el
    .getAnimations({ subtree: true })
    // The canvas fades only between loops, so a pause then shows the frame at full strength.
    .filter((animation) => animation.transitionProperty && animation.effect?.target !== m.canvas && !animation.effect?.pseudoElement)
    .map(({ effect, transitionProperty }) => [effect.target, transitionProperty, getComputedStyle(effect.target).getPropertyValue(transitionProperty)])
  for (const [el, property, value] of held) {
    if (!m.frozen.has(el)) m.frozen.set(el, { transition: el.style.getPropertyValue('transition') })
    const saved = m.frozen.get(el)
    if (!(property in saved)) saved[property] = el.style.getPropertyValue(property)
    // Important, to win over the reduced-motion rule in erp.css, which is too.
    el.style.setProperty('transition', 'none', 'important')
    el.style.setProperty(property, value)
  }
  m.canvas.querySelectorAll('[data-typing]').forEach((el) => el.removeAttribute('data-typing'))
  if (held.length) m.shown = null
}

// Puts back the inline styles freeze replaced, so the moment's own rules apply again.
function thaw(m) {
  for (const [el, saved] of m.frozen) for (const [property, value] of Object.entries(saved)) el.style.setProperty(property, value)
  m.frozen.clear()
}

// The start state, from the script: what it reveals is hidden, what it types is empty, what it swaps shows its first look.
function reset(m) {
  thaw(m)
  m.swaps.clear()
  for (const action of m.script) {
    if (action.do === 'reveal') whole(m, action.k)?.setAttribute('data-reveal', 'out')
    else if (action.do === 'type' && valueOf(m, action.into)) valueOf(m, action.into).textContent = ''
    else if (action.do === 'swap') setSwap(m, action.k, 0)
    else if (action.do === 'open' || action.do === 'close') part(m, action.menu)?.removeAttribute('data-open')
    else if (action.do === 'dialog') m.canvas.querySelector('.erp-dialog-layer')?.removeAttribute('data-open')
  }
  m.canvas.querySelectorAll('[data-pressed]').forEach((el) => el.removeAttribute('data-pressed'))
  m.canvas.querySelectorAll('[data-typing]').forEach((el) => el.removeAttribute('data-typing'))
  m.cursor.removeAttribute('data-down')
  m.cursor.removeAttribute('data-shown')
  m.cursorOn = null
  placeCursor(m, restPoint(m), true)
  m.ring.removeAttribute('data-shown')
  m.ring.removeAttribute('data-target')
  m.ringOn = null
  m.items.forEach((item) => item.removeAttribute('aria-current'))
  m.step = 1
}

// Sets the state after action i at once, with every transition off.
function jump(m, i) {
  m.el.setAttribute('data-instant', '')
  reset(m)
  for (let j = 0; j < i; j++) apply(m, m.script[j])
  void m.el.offsetWidth
  m.el.removeAttribute('data-instant')
  m.at = i - 1
  m.shown = i
}

// Moves to the state after action i with transitions on, so with less motion each part that changes fades and the rest stays.
function settle(m, i) {
  if (m.shown === null || m.shown > i) {
    reset(m)
    for (let j = 0; j < i; j++) apply(m, m.script[j])
  } else for (let j = m.shown; j < i; j++) apply(m, m.script[j])
  m.at = i - 1
  m.shown = i
}

// One action's lasting change, made at once.
function apply(m, action) {
  switch (action.do) {
    case 'step':
      m.step = action.n
      m.items.forEach((item) => (Number(item.dataset.step) === action.n ? item.setAttribute('aria-current', 'step') : item.removeAttribute('aria-current')))
      break
    case 'cursor': {
      const point = cursorPoint(m, action.to)
      if (!point) break
      placeCursor(m, point, true)
      m.cursor.setAttribute('data-shown', '')
      m.cursorOn = action.to
      break
    }
    case 'open': {
      const menu = part(m, action.menu)
      if (!menu) break
      placeMenu(m, menu, action.at)
      menu.setAttribute('data-open', '')
      break
    }
    case 'close':
      part(m, action.menu)?.removeAttribute('data-open')
      break
    case 'dialog': {
      const layer = m.canvas.querySelector('.erp-dialog-layer')
      if (!layer) break
      layer.toggleAttribute('data-open', action.open)
      // The ring never frames a part that an open dialog covers.
      if (action.open && m.ringOn && !layer.contains(part(m, m.ringOn))) m.ring.removeAttribute('data-shown')
      break
    }
    case 'type':
      if (m.typed.has(action.into)) valueOf(m, action.into).innerHTML = m.typed.get(action.into)
      break
    case 'ring':
      placeRing(m, action.to, true)
      m.ring.setAttribute('data-shown', '')
      if (!action.snap) cursorAway(m)
      break
    case 'reveal':
      whole(m, action.k)?.setAttribute('data-reveal', 'in')
      break
    case 'swap':
      setSwap(m, action.k, (m.swaps.get(action.k) ?? 0) + 1)
      break
  }
}

// Only the cursor, a click, typing and the ring's travel wait for their motion, so the dialog can close while the ring travels.
async function act(m, action, token) {
  switch (action.do) {
    case 'wait':
      return sleep(m, action.ms, token)
    case 'cursor': {
      const point = cursorPoint(m, action.to)
      if (!point) return
      const from = m.cursorAt
      placeCursor(m, point, false)
      m.cursor.setAttribute('data-shown', '')
      m.cursorOn = action.to
      if (!from || Math.hypot(point[0] - from[0], point[1] - from[1]) > 2) await sleep(m, CURSOR_MS, token)
      return
    }
    case 'click': {
      const target = part(m, action.on)
      m.cursor.setAttribute('data-down', '')
      target?.setAttribute('data-pressed', '')
      await sleep(m, PRESS_MS, token)
      m.cursor.removeAttribute('data-down')
      target?.removeAttribute('data-pressed')
      return
    }
    case 'type': {
      const value = valueOf(m, action.into)
      if (!value) return
      value.setAttribute('data-typing', '')
      for (let i = 1; i <= action.text.length; i++) {
        value.textContent = action.text.slice(0, i)
        await sleep(m, TYPE_MS, token)
      }
      value.removeAttribute('data-typing')
      apply(m, action)
      return
    }
    case 'ring': {
      // The ring snaps to the control clicked, then travels to the part that changed: cause, then result.
      const travel = !action.snap && m.ringOn && m.ring.hasAttribute('data-shown')
      placeRing(m, action.to, !travel)
      m.ring.setAttribute('data-shown', '')
      if (action.snap) return
      cursorAway(m)
      if (travel) await sleep(m, RING_MS, token)
      return
    }
    default:
      apply(m, action)
  }
}
