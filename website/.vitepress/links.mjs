// Every address the header, the footer and the pages share, so a page that moves changes here once.
export const DOCS = 'https://docs.indiacompliance.app'
export const GITHUB = 'https://github.com/resilient-tech/india-compliance'

export const LINKS = {
  frappeCloud: 'https://frappecloud.com/dashboard/signup?referrer=99df7a8f',
  install: `${DOCS}/docs/getting-started/installation`,
  installOwnServer: `${DOCS}/docs/getting-started/installation#on-your-own-server`,
  gstSetup: `${DOCS}/docs/configuration/gst_setup`,
  credits: `${DOCS}/docs/getting-started/india_compliance_account#credits`,
  partners: 'https://frappe.io/partners',
  blog: `${DOCS}/blog/`,
  whatsNew: `${DOCS}/whats-new`,
  forum: 'https://discuss.frappe.io/',
  email: 'hello@indiacompliance.app',
}

// wide: only from 640px; on a phone the bar keeps one row, and the footer carries the rest.
export const NAV = [
  { text: 'Docs', href: `${DOCS}/docs/getting-started/introduction` },
  { text: 'Blog', href: LINKS.blog, wide: true },
  { text: 'GitHub', href: GITHUB, wide: true },
]

export const FOOTER = [
  {
    title: 'Product',
    links: [
      { text: 'Docs', href: `${DOCS}/docs/getting-started/introduction` },
      { text: "What's new", href: LINKS.whatsNew },
      { text: 'Blog', href: LINKS.blog },
    ],
  },
  {
    title: 'Start',
    links: [
      { text: 'Frappe Cloud', href: LINKS.frappeCloud },
      { text: 'Install on your server', href: LINKS.installOwnServer },
      { text: 'GitHub', href: GITHUB },
    ],
  },
  {
    title: 'Contact',
    links: [{ text: LINKS.email, href: `mailto:${LINKS.email}` }],
  },
]
