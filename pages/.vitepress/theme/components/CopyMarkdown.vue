<script setup lang="ts">
import { ref } from 'vue'
import { useData, withBase } from 'vitepress'

// Copies the Markdown of the page, which the build writes next to it, to paste into a chat or a note.
const { page } = useData()
const status = ref('')
let clear: ReturnType<typeof setTimeout> | undefined

async function copy() {
  // The dev server sends the Markdown only to a request that asks for it.
  const text = fetch(withBase(`/${page.value.relativePath}`), { headers: { Accept: 'text/markdown' } })
    .then((response) => (response.ok ? response.text() : Promise.reject(new Error(response.statusText))))
  let copied
  try {
    // Safari copies only during the click, so the clipboard takes the download while it is still on its way.
    await navigator.clipboard.write([new ClipboardItem({ 'text/plain': text.then((t) => new Blob([t], { type: 'text/plain' })) })])
    copied = true
  } catch {
    // A browser that keeps the clipboard closed to scripts, such as an in-app browser, still copies a selection.
    copied = await text.then(copySelection, () => false)
  }
  status.value = copied ? 'Copied' : 'Could not copy'
  clearTimeout(clear)
  clear = setTimeout(() => (status.value = ''), 3000)
}

function copySelection(text: string) {
  const button = document.activeElement as HTMLElement | null
  const area = Object.assign(document.createElement('textarea'), { value: text, readOnly: true })
  area.style.cssText = 'position: fixed; opacity: 0'
  document.body.append(area)
  area.select()
  const copied = document.execCommand('copy')
  area.remove()
  // Selecting the text took the focus; a keyboard reader stays on the button.
  button?.focus()
  return copied
}
</script>

<template>
  <div v-if="page.markdownCopy" class="copy-markdown">
    <button type="button" :class="{ copied: status === 'Copied' }" @click="copy">Copy as Markdown</button>
    <span role="status">{{ status }}</span>
  </div>
</template>
