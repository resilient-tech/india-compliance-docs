import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vitepress'
import { blocks } from './blocks.mjs'
import { loadBlog } from './blog/data.mjs'
import { blogMarkdown } from './blog/markdown.mjs'
import { atomFeed, blogPage, writeFeed } from './blog/meta.mjs'
import { hasCopy, serveLlms, writeLlms } from './llms.mjs'
import { keepTerms } from './terms.mjs'


// Pages for writers: they show in `yarn docs:dev` and stay out of the published site.
const writerPages = ['docs/blocks.md', 'docs/glossary.md']
// Notes for blog writers; never a page.
const blogNotes = ['blog/_template.md', 'blog/README.md']
// The design system gallery is for review: pull-request previews build it, the published site leaves it out.
const reviewPages = process.env.CF_PAGES_BRANCH === 'main' ? ['design-system.md'] : []

export default defineConfig({
    // VitePress filters search by this value, and Algolia records take it from each page when crawled.
    lang: "en-IN",

    // common meta(head) tags
    head: [

        ['link', { rel: 'icon', href: '/favicon.svg', type: 'image/svg+xml' }],
        ['link', { rel: 'icon', href: '/favicon.ico', sizes: '48x48' }],
        ['link', { rel: 'apple-touch-icon', href: '/apple-touch-icon.png' }],

        ['meta', { name: 'viewport', content: 'width=device-width,initial-scale=1' }],
        ['meta', { name: 'author', content: 'Resilient Tech' }],
        ['meta', { name: 'keywords', content: 'India Compliance, Resilient Tech, ERP, ERPNext, Frappe, GSTR2A/2B, Reconciliation Tool, e-Invoice, e-Waybill, GST, India' }],
        ['meta', { name: 'robots', content: 'index, follow' }],
        ['meta', { name: 'copyright', content: `Copyright © ${new Date().getFullYear()}, Resilient Tech` }],
        ['meta', { name: 'revisit-after', content: '7 days' }],
        
        ['meta', { name: 'og:type', content: 'website' }],
        ['meta', { name: 'og:image', property: 'og:image', content: 'https://docs.indiacompliance.app/social.png' }],
        ['meta', { name: 'og:image:alt', content: 'India Compliance' }],
        ['meta', { name: 'og:image:width', content: '1200' }],
        ['meta', { name: 'og:image:height', content: '630' }],

        ['meta', { name: 'twitter:card', content: 'summary_large_image' }],
        ['meta', { name: 'twitter:image', content: 'https://docs.indiacompliance.app/social.png' }],
        ['meta', { name: 'twitter:image:alt', content: 'India Compliance' }],
        ['meta', { name: 'twitter:image:width', content: '1200' }],
        ['meta', { name: 'twitter:image:height', content: '630' }],

        // A sidebar group opens and closes only with JavaScript; without it, every group stays open.
        ['noscript', {}, '<style>.VPSidebarItem.collapsed > .items { display: block !important } .VPSidebarItem > .item > .caret { display: none }</style>'],

    ],


    // index page meta(head) tags
    title: "India Compliance",
    description: "Documentation and User Guide for India Compliance App",
    og_title:"India Compliance",
    og_url:"https://docs.indiacompliance.app/",

    lastUpdated: true,
    srcExclude: [...(process.env.NODE_ENV === 'production' ? writerPages : []), ...blogNotes, ...reviewPages],
    cleanUrls: "without-subfolders",

    // for specific page  meta(head) tags
    transformPageData(pageData, { siteConfig }) {
        const fm = pageData.frontmatter
        if (pageData.relativePath.startsWith('blog/')) {
            // A post shows its own dates and links on, so the docs footer would repeat them.
            fm.editLink ??= false
            fm.lastUpdated ??= false
            // VitePress reads the git date before this hook runs, so clear it as well.
            if (fm.lastUpdated === false) delete pageData.lastUpdated
            fm.prev ??= false
            fm.next ??= false
            // Only a post is long enough to need an outline.
            const isPost = pageData.relativePath.startsWith('blog/posts/')
            if (!isPost) {
                fm.aside ??= false
                fm.outline ??= false
            }
            fm.pageClass ??= isPost ? 'blog-post-page' : 'blog-list-page'
            fm.head = blogPage(pageData, loadBlog())
            return
        }

        pageData.markdownCopy = hasCopy(siteConfig, pageData.relativePath, writerPages)
        // A page keeps its own head tags, such as the design system page's noindex; the social tags below replace any from an earlier run.
        pageData.frontmatter.head = (pageData.frontmatter.head ?? []).filter(([, attrs]) => !/^(og|twitter):/.test(attrs?.name ?? ''))
        pageData.frontmatter.head.push(
            ['meta',
                {
                    name: 'og:title',
                    content: `${pageData?.frontmatter?.og_title ? pageData.frontmatter.og_title : "India Compliance"}`
                }
            ],
            ['meta',
                {
                    name: 'og:description',
                    content: `${pageData?.description ? pageData.description : "Documentation and User Guide for India Compliance App"}`
                }
            ],
            ['meta',
                {
                    name: 'og:url',
                    content: `${pageData?.frontmatter?.og_url ? pageData.frontmatter.og_url : "https://docs.indiacompliance.app/"}`
                }
            ],
            ['meta',
                {
                    name: 'twitter:title',
                    content: `${pageData?.frontmatter?.og_title ? pageData.frontmatter.og_title : "India Compliance"}`
                }
            ],
            ['meta',
                {
                    name: 'twitter:description',
                    content: `${pageData?.description ? pageData.description : "Documentation and User Guide for India Compliance App"}`
                }
            ],
            ['meta',
                {
                    name: 'twitter:url',
                    content: `${pageData?.frontmatter?.og_url ? pageData.frontmatter.og_url : "https://docs.indiacompliance.app/"}`
                }
            ],
        )
    },

    // The two files every page paints with start loading with the HTML, not after the CSS is read.
    transformHead({ assets }) {
        return assets
            .filter((href) => /\/(inter|manrope)-latin\.[\w-]+\.woff2$/.test(href))
            .map((href) => ['link', { rel: 'preload', as: 'font', type: 'font/woff2', href, crossorigin: '' }])
    },

    sitemap: {
        hostname: 'https://docs.indiacompliance.app/',
        lastmodDateOnly: false
    },

    markdown: {
        // VitePress 2 renamed lazyLoading to lazyLoad.
        image: { lazyLoad: true },
        config: (md) => {
            blocks(md)
            blogMarkdown(md)
            keepTerms(md)
        },
        container: {
            tipLabel: "Tip",
            infoLabel: "Info",
            warningLabel: "Warning",
            dangerLabel: "Danger",
            detailsLabel: "Details",
        },
    },

    themeConfig: {
        logo: { light: '/stamp-ink.svg', dark: '/stamp-ink-dark.svg', alt: '' },

        // The versions that get new features. The docs describe the first one.
        versions: [16, 15],

        outline: { level: [2, 3] },

        // theme/components/NotFound.vue shows these with a search box and links to the main pages.
        notFound: {
            title: "This page has moved or never existed",
            quote: "Search the docs, or open one of the pages below.",
        },

        editLink: {
            pattern:
                "https://github.com/resilient-tech/india-compliance-web/edit/main/pages/:path",
            text: "Edit this page on GitHub",
        },

        socialLinks: [
            {
                icon: "github",
                link: "https://github.com/resilient-tech/india-compliance/",
            },
        ],

        // On a tablet the docs pages' list has its own button, apart from the site links in the top bar.
        sidebarMenuLabel: "Pages",

        nav: nav(),

        sidebar: {
            "/docs/": sidebarDocs(),
        },

        search: {
            provider: "algolia",
            options: {
                appId: "RFULW5EJJD",
                apiKey: "1037e3c97bcd3fc44e18ce6ddcac5965",
                indexName: "indiacompliance",
                // The first screen lists the error pages and the monthly tasks (theme/search.ts); a recent search would push them down.
                disableUserPersonalization: true,
                translations: {
                    modal: {
                        searchBox: { placeholderText: "Type a word or paste the error message" },
                        // DocSearch puts the query in quotes after this; theme/search.ts adds the error pages and the ways to ask us below it.
                        noResultsScreen: { noResultsText: "No page matches" },
                    },
                },
            }
        }

    },

    buildEnd(siteConfig) {
        writeFeed(siteConfig.outDir, loadBlog())
        writeLlms(siteConfig, writerPages)
    },

    vite: {
        server: {
            // shared/ sits outside pages/, so the dev server may serve the repo root, whatever folder it starts in.
            fs: { allow: [fileURLToPath(new URL('../../', import.meta.url))] },
        },
        resolve: {
            // The last-updated line in one date format, whatever the reader's browser language.
            alias: [{
                find: /^.*\/VPDocFooterLastUpdated\.vue$/,
                replacement: fileURLToPath(new URL('./theme/components/LastUpdated.vue', import.meta.url)),
            }, {
                // "On this page" marks a section once its heading is in the top third of the screen.
                find: /^.*\/VPDocAsideOutline\.vue$/,
                replacement: fileURLToPath(new URL('./theme/components/DocAsideOutline.vue', import.meta.url)),
            }],
        },
        build: {
            // A small font inlined as data: is blocked by the site's font-src 'self'; every font stays a file.
            assetsInlineLimit: (file) => (/\.woff2?$/.test(file) ? false : undefined),
        },
        plugins: [{
            // The build writes the feed as a file; the dev server makes it on request.
            name: 'blog-feed',
            configureServer(server) {
                server.middlewares.use('/blog/feed.xml', (req, res) => {
                    res.setHeader('Content-Type', 'application/xml; charset=utf-8')
                    res.end(atomFeed(loadBlog()))
                })
            },
        }, {
            name: 'llms',
            configureServer(server) {
                server.middlewares.use((req, res, next) => serveLlms(server.config.vitepress, writerPages, req, res, next))
            },
        }],
    },

})

function nav() {
    return [
        {
            text: "Docs",
            link: "/docs/getting-started/introduction",
            activeMatch: "/docs/",
        },
        { text: "What's new", link: "/whats-new", activeMatch: "/whats-new" },
        { text: "Blog", link: "/blog/", activeMatch: "/blog/" }
    ];
}

// The group of the open page opens by itself; Troubleshooting stays open; the rest start closed.
function sidebarDocs() {
    return [
        {
            text: "Get started",
            collapsed: true,
            items: [
                { text: "Introduction", link: "/docs/getting-started/introduction" },
                { text: "Install India Compliance", link: "/docs/getting-started/installation" },
                { text: "India Compliance Account", link: "/docs/getting-started/india_compliance_account" },
                { text: "Versions", link: "/docs/versions" },
            ]
        },
        {
            text: "Set up",
            collapsed: true,
            items: [
                { text: "GST setup", link: "/docs/configuration/gst_setup" },
                { text: "How GST is picked", link: "/docs/configuration/how_gst_is_applied" },
                { text: "e-Invoice and e-Waybill setup", link: "/docs/ewaybill-and-einvoice/gst_settings" },
                { text: "GST Returns API setup", link: "/docs/purchase-reconciliation/purchase_reconciliation_setup" },
                { text: "TDS setup", link: "/docs/configuration/tds_configuration" },
            ]
        },
        {
            text: "Sales",
            collapsed: true,
            items: [
                { text: "Sales transactions", link: "/docs/configuration/sales_transaction" },
                { text: "Generate an e-Invoice", link: "/docs/ewaybill-and-einvoice/generating_e_invoice" },
                { text: "Generate an e-Waybill", link: "/docs/ewaybill-and-einvoice/generating_e_waybill" },
                { text: "Credit notes and debit notes", link: "/docs/configuration/credit_and_debit_notes" },
                { text: "GST on advances received", link: "/docs/configuration/gst_on_advances" },
                { text: "Export or sell to an SEZ unit", link: "/docs/configuration/exports_and_sez" },
                { text: "Out of scope of GST", link: "/docs/configuration/out_of_scope_of_gst" },
            ]
        },
        {
            text: "Purchases",
            collapsed: true,
            items: [
                { text: "Purchase transactions", link: "/docs/configuration/purchase_transaction" },
                { text: "Reverse charge", link: "/docs/configuration/reverse_charge" },
                { text: "Import goods with a Bill of Entry", link: "/docs/configuration/import_and_bill_of_entry" },
                { text: "ITC claim period", link: "/docs/gst-reports/itc_claim_period" },
                { text: "Reverse ITC", link: "/docs/configuration/other_transaction" },
                { text: "Input service distribution", link: "/docs/configuration/input_service_distribution" },
                { text: "Lower deduction certificate", link: "/docs/miscellaneous/lower_deduction_certificate" },
            ]
        },
        {
            // In the order of the month on the home page: GSTR-1 by the 11th, then reconcile with GSTR-2B and IMS, then GSTR-3B by the 20th.
            text: "Returns",
            collapsed: true,
            items: [
                { text: "GSTR-1", link: "/docs/gst-reports/gstr1" },
                { text: "Reconcile purchases", link: "/docs/purchase-reconciliation/reconciling_purchase" },
                { text: "Auto reconcile", link: "/docs/purchase-reconciliation/auto_reconcile" },
                { text: "Invoice Management System", link: "/docs/gst-reports/gst_ims" },
                { text: "GSTR-3B", link: "/docs/gst-reports/gstr3b" },
                { text: "GSTR-9", link: "/docs/gst-reports/gstr9" },
                { text: "Job work and ITC-04", link: "/docs/configuration/job_work" },
                { text: "Returns export", link: "/docs/gst-reports/gst_return_export" },
            ]
        },
        {
            text: "Reports and checks",
            collapsed: true,
            items: [
                { text: "Find a GST report", link: "/docs/gst-reports/miscellaneous_reports" },
                { text: "GSTIN verification", link: "/docs/miscellaneous/gstin_verification" },
                { text: "Audit trail", link: "/docs/miscellaneous/audit_trail" },
            ]
        },
        {
            // Open on every page, so a reader who is stuck sees the error pages.
            text: "Troubleshooting",
            collapsed: false,
            items: [
                { text: "GST errors on invoices", link: "/docs/miscellaneous/transaction_validations" },
                { text: "e-Invoice and e-Waybill errors", link: "/docs/ewaybill-and-einvoice/troubleshooting" },
                { text: "GST returns errors", link: "/docs/gst-reports/troubleshooting" },
            ]
        },
        {
            text: "Developer guide",
            collapsed: true,
            items: [
                { text: "Multi-site setup", link: "/docs/developer-guide/multi-site-setup" },
                { text: "Migrating from v13", link: "/docs/developer-guide/migrating-from-v13" },
                { text: "Sandbox", link: "/docs/developer-guide/sandbox" },
                { text: "e-Invoice QR", link: "/docs/developer-guide/e_invoice_qr" },
                { text: "Audit trail doctypes", link: "/docs/developer-guide/audit_trail_doctypes" },
            ]
        },
    ];
}
