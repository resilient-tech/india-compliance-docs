<script setup lang="ts">
import { onMounted, onUnmounted, shallowRef } from 'vue'
import SearchButton from './SearchButton.vue'

// From 48rem to 60rem the nav bar and its search scroll away; the Pages bar stays, so search goes there.
// On a phone, NavScreenPages.vue keeps the nav bar on docs pages instead; other pages keep this search.
// VitePress gives that bar no slot and draws it afresh on some pages, so the button follows the bar wherever it is now.
const bar = shallowRef<Element | null>(null)
let watcher: MutationObserver | undefined

onMounted(() => {
  const layout = document.querySelector('.Layout')
  if (!layout) return
  const find = () => (bar.value = layout.querySelector(':scope > .VPLocalNav > .container'))
  watcher = new MutationObserver(find)
  watcher.observe(layout, { childList: true })
  find()
})

onUnmounted(() => watcher?.disconnect())
</script>

<template>
  <Teleport v-if="bar" :to="bar">
    <SearchButton class="local-nav-search" />
  </Teleport>
</template>

<style>
/* Pages and Search, the ways to another page, sit together; On this page keeps the right end. */
.VPLocalNav .container > .local-nav-search {
  order: 1;
}

.VPLocalNav .container > .VPLocalNavOutlineDropdown {
  order: 2;
  margin-inline-start: auto;
}

/* With no Pages button, search starts at the page's edge. */
.VPLocalNav:not(.has-sidebar) .local-nav-search {
  padding-inline-start: 1.5rem;
}

@media (min-width: 48rem) {
  .VPLocalNav:not(.has-sidebar) .local-nav-search {
    padding-inline-start: 2rem;
  }
}

/* From 60rem the nav bar, with its search, stays on screen. */
@media (min-width: 60rem) {
  .VPLocalNav .local-nav-search {
    display: none;
  }
}
</style>
