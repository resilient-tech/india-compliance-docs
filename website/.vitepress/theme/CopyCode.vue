<script setup lang="ts">
defineProps<{ lines: string[]; label: string }>()
</script>

<template>
  <div class="copy-code">
    <div class="copy-bar">
      <span>{{ label }}</span>
      <!-- Hidden until copy.js runs, so a page without JavaScript shows no button that does nothing. -->
      <button type="button" class="copy-button" data-copy hidden>
        <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="14" height="14" x="8" y="8" rx="2" /><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" /></svg>
        <span data-copy-label aria-live="polite">Copy</span>
      </button>
    </div>
    <pre :aria-label="label" tabindex="0"><code><span v-for="line in lines" :key="line" class="copy-line">{{ line }}</span></code></pre>
  </div>
</template>
