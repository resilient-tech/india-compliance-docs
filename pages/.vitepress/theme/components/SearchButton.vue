<script setup lang="ts">
import { openSearch } from '../search'

// A small search button for a bar that stays on screen; it opens the same search as the nav bar.
</script>

<template>
  <button type="button" class="search-button" aria-haspopup="dialog" @click="openSearch()">
    <span class="vpi-search search-button-icon" aria-hidden="true"></span>
    <span class="search-button-text">Search</span>
  </button>
</template>

<style scoped>
.search-button {
  display: inline-flex;
  align-items: center;
  gap: 0.375rem;
  min-height: 44px;
  padding: 0 0.5rem;
  color: var(--vp-c-text-2);
  font-size: 0.75rem;
  font-weight: 500;
  line-height: 1.5rem;
  transition: color 0.25s;
}

.search-button:hover {
  color: var(--vp-c-text-1);
}

.search-button-icon {
  width: 0.875rem;
  height: 0.875rem;
}

@media (prefers-reduced-motion: reduce) {
  .search-button {
    transition: none;
  }
}
</style>
