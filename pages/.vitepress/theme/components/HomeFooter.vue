<script setup lang="ts">
import { nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRoute } from 'vitepress'

const year = new Date().getFullYear()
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

const groups = [
  {
    title: 'Product',
    links: [
      { text: 'Docs', href: '/docs/getting-started/introduction' },
      { text: "What's new", href: '/whats-new' },
      { text: 'Blog', href: '/blog/' },
    ],
  },
  {
    title: 'Community',
    links: [
      { text: 'GitHub', href: 'https://github.com/resilient-tech/india-compliance' },
      { text: 'Report an app bug', href: 'https://github.com/resilient-tech/india-compliance/issues' },
      { text: 'Frappe forum', href: 'https://discuss.frappe.io/' },
    ],
  },
  {
    title: 'Contact',
    links: [
      { text: 'hello@indiacompliance.app', href: 'mailto:hello@indiacompliance.app' },
      { text: 'api-support@indiacompliance.app', href: 'mailto:api-support@indiacompliance.app' },
    ],
  },
]
</script>

<template>
  <footer ref="footer" class="home-footer">
    <div class="home-footer-inner">
      <div class="home-footer-brand">
        <p class="home-footer-name"><a href="https://indiacompliance.app/">India Compliance</a></p>
        <p>GST for ERPNext, made by <a href="https://www.resilient.tech/">Resilient Tech</a>.</p>
      </div>
      <nav class="home-footer-groups" aria-label="Footer">
        <div v-for="group in groups" :key="group.title">
          <p class="home-footer-title">{{ group.title }}</p>
          <ul>
            <li v-for="link in group.links" :key="link.href"><a :href="link.href">{{ link.text }}</a></li>
          </ul>
        </div>
      </nav>
    </div>
    <div class="home-footer-base">
      <p>© {{ year }} Resilient Tech. Open source under GPL-3.0.</p>
      <p><a href="https://indiacompliance.app/terms">Terms</a><a href="https://indiacompliance.app/privacy">Privacy</a></p>
    </div>
  </footer>
</template>
