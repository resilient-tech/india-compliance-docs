<script setup lang="ts">
// VitePress's "On this page", with one change: a heading is current once it is in the top third of the screen.
// VitePress waited until the heading reached the nav bar, so the outline marked the last section while the reader read the next one.
import { onMounted, onUnmounted, onUpdated, useTemplateRef } from 'vue'
import { useData } from 'vitepress'
import { useLayout } from 'vitepress/theme-without-fonts'
import { useMediaQuery } from '@vueuse/core'
import { throttleAndDebounce } from 'vitepress/dist/client/theme-default/support/utils.js'
import VPDocOutlineItem from 'vitepress/dist/client/theme-default/components/VPDocOutlineItem.vue'

type Header = { element: HTMLElement; link: string; children?: Header[] }

const { theme } = useData()
const { headers, hasLocalNav } = useLayout()
const container = useTemplateRef<HTMLElement>('container')
const marker = useTemplateRef<HTMLElement>('marker')
const title = () => (typeof theme.value.outline === 'object' && !Array.isArray(theme.value.outline) && theme.value.outline.label) || 'On this page'

const isAsideVisible = useMediaQuery('(min-width: 80rem)')
const onScroll = throttleAndDebounce(setActiveLink, 100)
let prevActiveLink: HTMLElement | null = null
let ignoreScrollOnce = false

onMounted(() => {
  requestAnimationFrame(setActiveLink)
  addEventListener('scroll', onScroll)
  container.value?.addEventListener('click', onClick)
})
onUpdated(() => activateLink(location.hash))
onUnmounted(() => removeEventListener('scroll', onScroll))

function onClick(event: Event) {
  if (!isAsideVisible.value) return
  const hash = event.target instanceof Element ? event.target.closest('a')?.hash : null
  if (hash) {
    ignoreScrollOnce = true
    activateLink(hash)
  }
}

const flat = (list: Header[]): Header[] => list.flatMap((header) => [header, ...flat(header.children ?? [])])

function setActiveLink() {
  if (!isAsideVisible.value) return
  if (ignoreScrollOnce) {
    ignoreScrollOnce = false
    return
  }
  if (scrollY < 1) return activateLink(null)
  const tops = flat(headers.value as Header[])
    .map(({ element, link }) => ({ link, top: element.getBoundingClientRect().top }))
    .sort((a, b) => a.top - b.top)
  if (!tops.length) return activateLink(null)
  if (scrollY + innerHeight >= document.body.offsetHeight) return activateLink(tops.at(-1)!.link)
  let active: string | null = null
  for (const { link, top } of tops) {
    if (top > innerHeight / 3) break
    active = link
  }
  activateLink(active)
}

function activateLink(hash: string | null) {
  const link = hash ? container.value?.querySelector<HTMLElement>(`a[href$="${decodeURIComponent(hash)}"]`) ?? null : null
  if (link === prevActiveLink) return
  prevActiveLink?.classList.remove('active')
  prevActiveLink = link
  if (link) {
    link.classList.add('active')
    if (marker.value) {
      marker.value.style.top = `${link.offsetTop + ((link.offsetParent as HTMLElement | null)?.offsetTop ?? 0) + (link.offsetHeight - marker.value.offsetHeight) / 2}px`
      marker.value.style.opacity = '1'
    }
    link.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
  } else if (marker.value) {
    marker.value.style.top = ''
    marker.value.style.opacity = '0'
  }
}
</script>

<template>
  <nav aria-labelledby="doc-outline-aria-label" class="VPDocAsideOutline" :class="{ 'has-outline': hasLocalNav }" ref="container">
    <div class="content">
      <div class="outline-marker" ref="marker" />
      <div aria-level="2" class="outline-title" id="doc-outline-aria-label" role="heading">{{ title() }}</div>
      <VPDocOutlineItem :headers="headers" :root="true" />
    </div>
  </nav>
</template>

<style scoped>
.VPDocAsideOutline {
  display: none;
}

.VPDocAsideOutline.has-outline {
  display: block;
}

.content {
  position: relative;
  border-inline-start: 1px solid var(--vp-c-divider);
  padding-inline-start: 1rem;
  font-size: 0.8125rem;
  font-weight: 500;
}

.outline-marker {
  position: absolute;
  top: 2rem;
  inset-inline-start: -1px;
  z-index: 0;
  opacity: 0;
  width: 2px;
  border-radius: 2px;
  height: 1.125rem;
  background-color: var(--vp-c-brand-1);
  transition: top 0.25s cubic-bezier(0, 1, 0.5, 1), background-color 0.5s, opacity 0.25s;
}

.outline-title {
  line-height: 2.2857143;
  font-size: 0.875rem;
  font-weight: 600;
}
</style>
