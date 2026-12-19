<script setup lang="ts">
import { openSearch } from '../search'

// VitePress closes the tablet's page list on Escape and gives the focus back to the Pages button; Close does the same.
function close() {
  dispatchEvent(new KeyboardEvent('keyup', { key: 'Escape' }))
}

function search() {
  close()
  openSearch()
}
</script>

<template>
  <div class="sidebar-top">
    <button type="button" class="sidebar-top-search" aria-haspopup="dialog" @click="search">
      <span class="vpi-search sidebar-top-search-icon" aria-hidden="true"></span>
      Search
    </button>
    <button type="button" class="sidebar-top-close" @click="close">
      <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
        <path d="M18 6 6 18M6 6l12 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
      </svg>
      Close
    </button>
  </div>
</template>

<style scoped>
/* It stays at the top of the list while the list scrolls, so the way out is always in reach.
   The list's 2rem top padding would leave a strip above it, so it sticks 2rem higher. */
.sidebar-top {
  position: sticky;
  top: -2rem;
  z-index: 1;
  display: flex;
  gap: 8px;
  margin: -2rem -2rem 0;
  padding: 1rem 2rem 0.75rem;
  border-bottom: 1px solid var(--vp-c-divider);
  background-color: var(--vp-sidebar-bg-color);
}

.sidebar-top button {
  display: flex;
  align-items: center;
  gap: 8px;
  min-height: 44px;
  border: 1px solid var(--vp-c-border);
  border-radius: 8px;
  color: var(--vp-c-text-1);
  font-size: 14px;
  font-weight: 500;
  transition: border-color 0.25s;
}

.sidebar-top button:hover {
  border-color: var(--vp-c-brand-1);
}

.sidebar-top .sidebar-top-search {
  flex: 1;
  padding: 0 12px;
  background-color: var(--vp-c-bg);
  color: var(--vp-c-text-2);
  text-align: start;
}

.sidebar-top-search-icon {
  width: 16px;
  height: 16px;
}

.sidebar-top-close {
  padding: 0 12px;
}

/* From 60rem the list is always open, with search in the nav bar above it. */
@media (min-width: 60rem) {
  .sidebar-top {
    display: none;
  }
}

@media (prefers-reduced-motion: reduce) {
  .sidebar-top button {
    transition: none;
  }
}
</style>
