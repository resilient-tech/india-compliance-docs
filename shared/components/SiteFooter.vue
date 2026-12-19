<script setup lang="ts">
import { nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRoute } from 'vitepress'
import Mark from './Mark.vue'

withDefaults(
  defineProps<{
    groups: { title: string; links: { text: string; href: string }[] }[]
    year?: number
  }>(),
  { year: () => new Date().getFullYear() },
)

const footer = ref<HTMLElement>()
const route = useRoute()

// The footer's columns start and end with the page's content column, which sits differently on the home page, on a page with an outline and on one without.
function align() {
  const column = document.querySelector('.ic-home .home-hero, .VPDoc .content-container')
  if (!column || !footer.value) return
  const box = column.getBoundingClientRect()
  footer.value.style.setProperty('--start', `${box.left}px`)
  footer.value.style.setProperty('--end', `${document.documentElement.clientWidth - box.right}px`)
  footer.value.classList.add('is-aligned')
}

onMounted(() => {
  align()
  window.addEventListener('resize', align, { passive: true })
})
onBeforeUnmount(() => window.removeEventListener('resize', align))
watch(() => route.path, () => nextTick(align))
</script>

<template>
  <footer ref="footer" class="site-footer">
    <div class="site-footer-inner">
      <div class="site-footer-brand">
        <p class="site-footer-name"><a href="https://indiacompliance.app/"><Mark :size="16" />India Compliance</a></p>
        <p>GST for ERPNext, made by <a href="https://www.resilient.tech/">Resilient Tech</a>.</p>
      </div>
      <nav class="site-footer-groups" aria-label="Footer">
        <div v-for="group in groups" :key="group.title">
          <p class="site-footer-title">{{ group.title }}</p>
          <ul>
            <li v-for="link in group.links" :key="link.href"><a :href="link.href">{{ link.text }}</a></li>
          </ul>
        </div>
      </nav>
    </div>
    <div class="site-footer-base">
      <p>© {{ year }} Resilient Tech. Open source under GPL-3.0.</p>
      <p><a href="https://indiacompliance.app/terms">Terms</a><a href="https://indiacompliance.app/privacy">Privacy</a></p>
    </div>
  </footer>
</template>

<style>
.site-footer {
  border-top: 1px solid var(--ic-divider);
  background-color: var(--ic-bg-alt);
  color: var(--ic-text-2);
  font-size: 14px;
  line-height: 22px;
}

.site-footer-inner,
.site-footer-base {
  max-width: 72rem;
  margin: 0 auto;
  padding: 0 24px;
}

@media (min-width: 640px) {
  .site-footer-inner,
  .site-footer-base {
    padding: 0 48px;
  }
}

@media (min-width: 960px) {
  .site-footer-inner,
  .site-footer-base {
    padding: 0 64px;
  }
}

/* Once align() has measured the page's content column, the footer takes the same edges. */
.site-footer.is-aligned :is(.site-footer-inner, .site-footer-base) {
  max-width: none;
  padding-right: var(--end);
  padding-left: var(--start);
}

/* The name sits above the links, so the links keep their width in a content column as narrow as 664px. */
.site-footer-inner {
  display: grid;
  gap: 32px;
  padding-top: 56px;
  padding-bottom: 48px;
}

.site-footer-name {
  color: var(--ic-text-1);
  font-family: var(--ic-font-heading);
  font-size: 17px;
  font-weight: 600;
  line-height: 24px;
}

.site-footer-brand p + p {
  margin-top: 6px;
}

.site-footer-groups {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 32px 24px;
}

@media (min-width: 640px) {
  .site-footer-groups {
    grid-template-columns: minmax(0, 1fr) minmax(0, 1fr) minmax(0, 1.6fr);
  }
}

/* Email addresses take a full row on a phone, so they never break. */
.site-footer-groups > div:last-child {
  grid-column: 1 / -1;
}

@media (min-width: 640px) {
  .site-footer-groups > div:last-child {
    grid-column: auto;
  }
}

.site-footer-groups > div:last-child a {
  overflow-wrap: normal;
  white-space: nowrap;
}

.site-footer-title {
  color: var(--ic-text-1);
  font-size: 14px;
  font-weight: 600;
}

.site-footer ul {
  display: grid;
  gap: 8px;
  margin-top: 11px;
}

/* Each link is at least 24px tall, so it is easy to tap. */
.site-footer a {
  display: inline-block;
  min-height: 24px;
  line-height: 24px;
  color: var(--ic-text-2);
  overflow-wrap: anywhere;
}

/* On a touch screen a link in the footer's lists is 44px tall, as a thumb is wider than a pointer. */
@media (pointer: coarse) {
  .site-footer ul a {
    display: inline-flex;
    align-items: center;
    min-height: 44px;
  }
}

.site-footer a:hover {
  color: var(--ic-accent);
}

.site-footer-brand a {
  color: var(--ic-text-1);
  font-weight: 500;
}

.site-footer-name a {
  display: inline-flex;
  align-items: baseline;
  gap: 8px;
  font-weight: 600;
}

.site-footer-base {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 8px 24px;
  padding-top: 20px;
  padding-bottom: 28px;
  border-top: 1px solid var(--ic-divider);
  font-size: 13px;
}

@media (min-width: 640px) {
  .site-footer-base {
    border-top: 0;
    background-image: linear-gradient(var(--ic-divider), var(--ic-divider));
    background-position: top;
    background-repeat: no-repeat;
    background-size: calc(100% - 96px) 1px;
  }

  .site-footer.is-aligned .site-footer-base {
    background-position: var(--start) 0;
    background-size: calc(100% - var(--start) - var(--end)) 1px;
  }
}

@media (min-width: 960px) {
  .site-footer-base {
    background-size: calc(100% - 128px) 1px;
  }
}

.site-footer-base p:last-child {
  display: flex;
  gap: 20px;
}
</style>
