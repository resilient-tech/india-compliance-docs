<script setup lang="ts">
const year = new Date().getFullYear()

const groups = [
  {
    title: 'Product',
    links: [
      { text: 'Docs', href: '/docs/getting-started/introduction' },
      { text: "What's new", href: '/whats-new' },
      { text: 'Blog', href: '/blog/' },
      { text: 'indiacompliance.app', href: 'https://indiacompliance.app/' },
    ],
  },
  {
    title: 'Community',
    links: [
      { text: 'GitHub', href: 'https://github.com/resilient-tech/india-compliance' },
      { text: 'Report an issue', href: 'https://github.com/resilient-tech/india-compliance/issues' },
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
  <footer class="home-footer">
    <div class="home-footer-inner">
      <div class="home-footer-brand">
        <p class="home-footer-name">India Compliance</p>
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
