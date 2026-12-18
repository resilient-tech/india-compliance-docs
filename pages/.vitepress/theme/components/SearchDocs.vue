<script setup lang="ts">
import { computed } from 'vue'
import { useData } from 'vitepress'

// A large search field for pages without a sidebar. It opens the same search as the nav bar.
const { theme } = useData()
const placeholder = computed(
  () => theme.value.search?.options?.translations?.modal?.searchBox?.placeholderText ?? 'Type a word or paste the error message',
)

// The nav bar button loads the search on its first click, so click it in place of opening the search directly.
function openSearch() {
  document.querySelector<HTMLButtonElement>('.VPNavBarSearch .VPNavBarSearchButton')?.click()
}
</script>

<template>
  <button type="button" class="search-docs" aria-haspopup="dialog" @click="openSearch">
    <span class="vpi-search search-docs-icon" aria-hidden="true"></span>
    <span class="search-docs-text">{{ placeholder }}</span>
    <span class="search-docs-action">Search</span>
  </button>
</template>

<style scoped>
.search-docs {
  display: flex;
  align-items: center;
  gap: 12px;
  width: 100%;
  max-width: 40rem;
  min-height: 56px;
  padding: 8px 8px 8px 16px;
  border: 1px solid var(--vp-c-border);
  border-radius: 8px;
  background: var(--vp-c-bg);
  box-shadow: 0 1px 2px rgb(0 0 0 / 0.04), 0 4px 12px -4px rgb(0 0 0 / 0.08);
  color: var(--vp-c-text-2);
  font-size: 16px;
  line-height: 24px;
  text-align: start;
  cursor: text;
  transition: border-color 0.2s;
}

.search-docs:hover {
  border-color: var(--vp-c-brand-1);
}

.search-docs:focus-visible {
  outline: 2px solid var(--vp-c-brand-1);
  outline-offset: 2px;
}

.search-docs-icon {
  flex: none;
  width: 20px;
  height: 20px;
  color: var(--vp-c-text-2);
}

.search-docs-text {
  flex: 1;
}

.search-docs-action {
  flex: none;
  padding: 8px 16px;
  border-radius: 6px;
  background: var(--vp-button-brand-bg);
  color: var(--vp-button-brand-text);
  font-weight: 600;
  line-height: 24px;
}

.search-docs:hover .search-docs-action {
  background: var(--vp-button-brand-hover-bg);
}

/* On a narrow phone the placeholder needs the whole width; the field still reads as a search box. */
@media (width < 420px) {
  .search-docs-action {
    display: none;
  }

  .search-docs {
    padding-right: 16px;
  }
}

.dark .search-docs {
  background: var(--vp-c-bg-soft);
  box-shadow: none;
}

@media (prefers-reduced-motion: reduce) {
  .search-docs {
    transition: none;
  }
}
</style>
