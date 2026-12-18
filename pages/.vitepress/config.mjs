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

export default defineConfig({
    // VitePress filters search by this value, and Algolia records take it from each page when crawled.
    lang: "en-IN",

    // common meta(head) tags
    head: [

        ['link', { rel: 'icon', href: 'https://docs.indiacompliance.app/favicon.ico' }],

        ['meta', { name: 'viewport', content: 'width=device-width,initial-scale=1' }],
        ['meta', { name: 'author', content: 'Resilient Tech' }],
        ['meta', { name: 'keywords', content: 'India Compliance, Resilient Tech, ERP, ERPNext, Frappe, GSTR2A/2B, Reconciliation Tool, e-Invoice, e-Waybill, GST, India' }],
        ['meta', { name: 'robots', content: 'index, follow' }],
        ['meta', { name: 'copyright', content: `Copyright © ${new Date().getFullYear()}, Resilient Tech` }],
        ['meta', { name: 'revisit-after', content: '7 days' }],
        
        ['meta', { name: 'og:type', content: 'website' }],
        ['meta', { name: 'og:image', property: 'og:image', content: 'https://docs.indiacompliance.app/logo.jpg' }],
        ['meta', { name: 'og:image:alt', content: 'India Compliance Logo' }],
        ['meta', { name: 'og:image:width', content: '1200' }],
        ['meta', { name: 'og:image:height', content: '675' }],

        ['meta', { name: 'twitter:card', content: 'summary_large_image' }],
        ['meta', { name: 'twitter:image', content: 'https://docs.indiacompliance.app/logo.jpg' }],
        ['meta', { name: 'twitter:image:alt', content: 'India Compliance Logo' }],
        ['meta', { name: 'twitter:image:width', content: '1200' }],
        ['meta', { name: 'twitter:image:height', content: '675' }],

    ],


    // index page meta(head) tags
    title: "India Compliance",
    description: "Documentation and User Guide for India Compliance App",
    og_title:"India Compliance",
    og_url:"https://docs.indiacompliance.app/",

    lastUpdated: true,
    srcExclude: process.env.NODE_ENV === 'production' ? [...writerPages, ...blogNotes] : blogNotes,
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
        pageData.frontmatter.head = []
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
                "https://github.com/resilient-tech/india-compliance-docs/edit/main/pages/:path",
            text: "Edit this page on GitHub",
        },

        socialLinks: [
            {
                icon: "github",
                link: "https://github.com/resilient-tech/india-compliance/",
            },
        ],

        // On a phone the site menu button says "Menu", so the docs pages' list needs a name of its own.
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
                // Records crawled before the site's language became en-IN carry en-UK; find both until the next crawl.
                transformSearchClient(client) {
                    const widen = (request) => {
                        const filters = request?.params?.facetFilters ?? request?.facetFilters
                        if (!Array.isArray(filters)) return request
                        const both = filters.map((filter) => (filter === 'lang:en-IN' ? ['lang:en-IN', 'lang:en-UK'] : filter))
                        return request.params?.facetFilters ? { ...request, params: { ...request.params, facetFilters: both } } : { ...request, facetFilters: both }
                    }
                    const search = client.search.bind(client)
                    client.search = (query, ...rest) =>
                        search(Array.isArray(query) ? query.map(widen) : { ...query, requests: query.requests.map(widen) }, ...rest)
                    return client
                },
                // The first screen lists the error pages and the monthly tasks (theme/search.ts); a recent search would push them down.
                disableUserPersonalization: true,
                // DocSearch puts the query in quotes after noResultsText, then this link; theme/search.ts adds the error pages between them.
                // VitePress sends this function to the browser as text, so it uses nothing from this file.
                getMissingResultsUrl: () => "https://github.com/resilient-tech/india-compliance-docs/issues/new",
                translations: {
                    modal: {
                        searchBox: { placeholderText: "Type a word or paste the error message" },
                        noResultsScreen: {
                            noResultsText: "No page matches",
                            reportMissingResultsText: "If no page has the answer,",
                            reportMissingResultsLinkText: "tell us on GitHub",
                        },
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
        resolve: {
            // The last-updated line in one date format, whatever the reader's browser language.
            alias: [{
                find: /^.*\/VPDocFooterLastUpdated\.vue$/,
                replacement: fileURLToPath(new URL('./theme/components/LastUpdated.vue', import.meta.url)),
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

function sidebarDocs() {
    return [
        {
            text: "Get started",
            items: [
                { text: "Introduction", link: "/docs/getting-started/introduction" },
                { text: "Install India Compliance", link: "/docs/getting-started/installation" },
                { text: "India Compliance Account", link: "/docs/getting-started/india_compliance_account" },
                { text: "Versions", link: "/docs/versions" },
            ]
        },
        {
            text: "Set up",
            items: [
                { text: "GST setup", link: "/docs/configuration/gst_setup" },
                { text: "How GST is picked", link: "/docs/configuration/how_gst_is_applied" },
                { text: "e-Invoice and e-Waybill setup", link: "/docs/ewaybill-and-einvoice/gst_settings" },
                { text: "GST Returns API setup", link: "/docs/purchase-reconciliation/purchase_reconciliation_setup" },
                { text: "TDS setup", link: "/docs/configuration/tds_configuration" },
            ]
        },
        {
            text: "Transactions",
            items: [
                { text: "Sales transactions", link: "/docs/configuration/sales_transaction" },
                { text: "Export or sell to an SEZ unit", link: "/docs/configuration/exports_and_sez" },
                { text: "Purchase transactions", link: "/docs/configuration/purchase_transaction" },
                { text: "Reverse charge", link: "/docs/configuration/reverse_charge" },
                { text: "Import goods with a Bill of Entry", link: "/docs/configuration/import_and_bill_of_entry" },
                { text: "Job work and ITC-04", link: "/docs/configuration/job_work" },
                { text: "ITC claim period", link: "/docs/gst-reports/itc_claim_period" },
                { text: "Other GST transactions", link: "/docs/configuration/other_transaction" },
                { text: "Credit notes and debit notes", link: "/docs/configuration/credit_and_debit_notes" },
                { text: "Out of scope of GST", link: "/docs/configuration/out_of_scope_of_gst" },
                { text: "Input service distribution", link: "/docs/configuration/input_service_distribution" },
                { text: "Generate an e-Invoice", link: "/docs/ewaybill-and-einvoice/generating_e_invoice" },
                { text: "Generate an e-Waybill", link: "/docs/ewaybill-and-einvoice/generating_e_waybill" },
                { text: "Lower deduction certificate", link: "/docs/miscellaneous/lower_deduction_certificate" },
            ]
        },
        {
            text: "Returns",
            collapsed: true,
            items: [
                { text: "GSTR-1", link: "/docs/gst-reports/gstr1" },
                { text: "GSTR-3B", link: "/docs/gst-reports/gstr3b" },
                { text: "GSTR-9", link: "/docs/gst-reports/gstr9" },
                { text: "Export GSTR-2A or GSTR-2B", link: "/docs/gst-reports/gst_return_export" },
            ]
        },
        {
            text: "Reconciliation",
            collapsed: true,
            items: [
                { text: "Reconcile purchases", link: "/docs/purchase-reconciliation/reconciling_purchase" },
                { text: "Auto reconcile", link: "/docs/purchase-reconciliation/auto_reconcile" },
                { text: "Invoice Management System", link: "/docs/gst-reports/gst_ims" },
            ]
        },
        {
            text: "Reports and checks",
            collapsed: true,
            items: [
                { text: "Find a GST report", link: "/docs/gst-reports/miscellaneous_reports" },
                { text: "GSTIN verification", link: "/docs/miscellaneous/gstin_verification" },
                { text: "Audit trail", link: "/docs/miscellaneous/audit_trail" },
                { text: "e-Invoice and e-Waybill FAQs", link: "/docs/ewaybill-and-einvoice/faqs" },
            ]
        },
        {
            text: "Troubleshooting",
            collapsed: true,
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
