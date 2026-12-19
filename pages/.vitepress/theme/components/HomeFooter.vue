<script setup lang="ts">
import SiteFooter from '../../../../shared/components/SiteFooter.vue'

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
  <SiteFooter :groups="groups" />
</template>
