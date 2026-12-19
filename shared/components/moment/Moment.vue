<script setup lang="ts">
import { computed, h, provide } from 'vue'
import { openParts, ringTarget, type Action, type Step } from './types'
import './erp.css'

const props = withDefaults(
  defineProps<{
    id: string
    steps: Step[]
    mode: 'animated' | 'still'
    script?: Action[]
    // The real width of the ERPNext screen drawn, in pixels.
    width?: number
    crop?: boolean
  }>(),
  { width: 1000 },
)

// The markup is the end state, so the ring sits where the script's last ring action leaves it.
const isRing = (action: Action): action is Extract<Action, { do: 'ring' }> => action.do === 'ring'
provide(
  ringTarget,
  computed(() => props.script?.findLast(isRing)?.to),
)
// A menu or the dialog is open at the end when the script's last word on it opens it.
provide(
  openParts,
  computed(() => {
    const menus = new Set<string>()
    let dialog = false
    for (const action of props.script ?? []) {
      if (action.do === 'open') menus.add(action.menu)
      else if (action.do === 'close') menus.delete(action.menu)
      else if (action.do === 'dialog') dialog = action.open
    }
    return { menus, dialog }
  }),
)
// The player reads the script from the page; an escaped < keeps it from closing the script element.
const json = computed(() => props.script && JSON.stringify(props.script).replace(/</g, '\\u003c'))
// A template drops a <script> tag, so this one is made by a render function.
// Each step of an animated moment is a button that shows its end state; it stays disabled until the player runs.
const ScriptJson = () => h('script', { type: 'application/json', 'data-moment-script': '', innerHTML: json.value })
</script>

<template>
  <div class="ic-moment" :class="{ 'is-crop': crop }" :data-moment="id" :data-mode="mode" :style="{ '--moment-w': `${width}px` }">
    <ol class="ic-moment-steps" role="list">
      <li v-for="(step, i) in steps" :key="i" :data-step="i + 1" :aria-current="i === steps.length - 1 ? 'step' : undefined">
        <button v-if="mode === 'animated'" type="button" class="ic-moment-step" disabled>
          <span>{{ step.text }}<small v-if="step.note">{{ step.note }}</small></span>
        </button>
        <span v-else>{{ step.text }}<small v-if="step.note">{{ step.note }}</small></span>
      </li>
    </ol>
    <div class="ic-moment-screen" aria-hidden="true">
      <div class="ic-moment-canvas">
        <slot />
        <template v-if="mode === 'animated'">
          <div class="ic-moment-ring" data-moment-ring hidden />
          <div class="ic-moment-cursor" data-moment-cursor hidden>
            <svg viewBox="0 0 24 24" fill="#171717" stroke="#ffffff" stroke-width="1.5" stroke-linejoin="round"><path d="M4.037 4.688a.495.495 0 0 1 .651-.651l16 6.5a.5.5 0 0 1-.063.947l-6.124 1.58a2 2 0 0 0-1.438 1.435l-1.579 6.126a.5.5 0 0 1-.947.063z" /></svg>
          </div>
        </template>
      </div>
    </div>
    <button v-if="mode === 'animated'" type="button" class="ic-moment-pause" data-moment-pause aria-label="Pause">
      <svg class="ic-moment-pause-icon" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="14" y="3" width="5" height="18" rx="1" /><rect x="5" y="3" width="5" height="18" rx="1" /></svg>
      <svg class="ic-moment-play-icon" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 .003 3.458l-12 7A2 2 0 0 1 5 19z" /></svg>
    </button>
    <ScriptJson v-if="json" />
  </div>
</template>
