<script setup lang="ts">
// On a phone the top bar's Menu is the one way to another page: on a docs page it lists the docs pages below the site links.
import { inject, nextTick, onMounted, useTemplateRef } from 'vue'
import { useLayout } from 'vitepress/theme-without-fonts'
import { navInjectionKey } from 'vitepress/dist/client/theme-default/composables/nav.js'
import VPSidebarGroup from 'vitepress/dist/client/theme-default/components/VPSidebarGroup.vue'

const { hasSidebar, sidebarGroups } = useLayout()
const { closeScreen } = inject(navInjectionKey) as { closeScreen: () => void }
const list = useTemplateRef<HTMLElement>('list')

// The Menu opens at its top, with the site links; a page low in the list scrolls up just enough to show.
onMounted(() => nextTick(() => requestAnimationFrame(() => {
  const screen = list.value?.closest<HTMLElement>('.VPNavScreen')
  const link = list.value?.querySelector<HTMLElement>('.VPSidebarItem.is-link.is-active > .item')
  if (!screen || !link) return
  const below = link.getBoundingClientRect().bottom - screen.getBoundingClientRect().bottom + 48
  if (below > 0) screen.scrollTop += below
})))

// A link to the page already open changes no route, so VitePress would leave the Menu open.
function closeOnLink(event: MouseEvent) {
  if ((event.target as Element).closest('a')) closeScreen()
}
</script>

<template>
  <nav v-if="hasSidebar" ref="list" class="nav-screen-pages" aria-label="Docs pages" @click="closeOnLink">
    <VPSidebarGroup :items="sidebarGroups" />
  </nav>
</template>

<style>
.nav-screen-pages {
  margin-top: 1.5rem;
  border-top: 1px solid var(--vp-c-divider);
  padding-top: 1.5rem;
}

/* The site links, Appearance, then the docs pages; GitHub goes to the end. */
.VPNavScreen .container {
  display: flex;
  flex-direction: column;
}

.VPNavScreen .container > .social-links {
  order: 1;
  margin-top: 1.5rem;
}

/* On a docs page on a phone, the top bar holds the Menu and the search, so it stays on screen, with On this page under it.
   The Pages button and the second search in that bar go. Tablets and desktops keep their layout. */
@media (max-width: 47.999rem) {
  .VPNav:has(.VPNavBar.has-sidebar) {
    position: sticky;
  }

  .Layout > .VPLocalNav.has-sidebar {
    top: calc(var(--vp-nav-height) + var(--vp-layout-top-height, 0px));
  }

  .VPLocalNav.has-sidebar .menu,
  .VPLocalNav.has-sidebar .local-nav-search {
    display: none;
  }

  /* VitePress sizes the list of headings for a top bar that has scrolled away. */
  .VPLocalNav.has-sidebar .VPLocalNavOutlineDropdown .items {
    max-height: calc(100dvh - var(--vp-nav-height) - 5.375rem);
  }

  /* A heading that a link opens lands below both bars. */
  .Layout:has(.VPLocalNav.has-sidebar) .vp-doc [id] {
    scroll-margin-top: calc(var(--vp-nav-height) + 2.9375rem + var(--vp-extra-scroll-margin, 1.5rem));
  }
}
</style>
