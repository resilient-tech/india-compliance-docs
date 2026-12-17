import { defineConfig } from 'vitepress'
import { version } from '../../package.json'
import { blocks } from './blocks.mjs'


// Pages for writers: they show in `yarn docs:dev` and stay out of the published site.
const writerPages = ['docs/blocks.md', 'docs/glossary.md']

export default defineConfig({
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
    srcExclude: process.env.NODE_ENV === 'production' ? writerPages : [],
    cleanUrls: "without-subfolders",

    // for specific page  meta(head) tags
    transformPageData(pageData) {
        const fm = pageData.frontmatter
        if (pageData.relativePath.startsWith('blog/')) {
            // A post shows its own date and pager, so the docs footer would repeat them.
            fm.editLink ??= false
            fm.lastUpdated ??= false
            // VitePress reads the git date before this hook runs, so clear it as well.
            if (fm.lastUpdated === false) delete pageData.lastUpdated
            fm.prev ??= false
            fm.next ??= false
            // Only a post is long enough to need an outline.
            if (!pageData.relativePath.startsWith('blog/posts/')) fm.aside ??= false
            if (pageData.relativePath.startsWith('blog/authors/') && fm.name) pageData.title ||= fm.name
        }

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
        image: { lazyLoading: true },
        config: blocks,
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

        notFound: {
            title: "This page has moved or never existed",
            quote: "Search the docs with the box at the top, or start from the introduction.",
            link: "/docs/getting-started/introduction",
            linkText: "Open the docs",
            linkLabel: "Open the docs introduction",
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

        footer: {
            message: "<a href=https://www.resilient.tech/> Powered by Resilient Tech <a> ",
            copyright: `Copyright © ${new Date().getFullYear()}`,
        },

        comment: {
            repo: 'resilient-tech/india-compliance',
            themes: 'github-light',
            issueTerm: 'pathname'
        },

        nav: nav(),

        sidebar: {
            "/docs/": sidebarDocs(),
        },

        search: {
            provider: "algolia",
            options: {
                appId: "RFULW5EJJD",
                apiKey: "1037e3c97bcd3fc44e18ce6ddcac5965",
                indexName: "indiacompliance"
            }
        }

    },

    vite: {
        build: {
            ssr: false,
        },
    },

})

function nav() {
    return [
        {
            text: "Docs",
            link: "/docs/getting-started/introduction",
            activeMatch: "/docs/",
        },
        { text: "Blog", link: "blog/index", activeMatch: "/blog/" }
    ];
}

function sidebarDocs() {
    return [
        {
            text: "Get started",
            collapsible: true,
            items: [
                { text: "Introduction", link: "/docs/getting-started/introduction" },
                { text: "Install India Compliance", link: "/docs/getting-started/installation" },
                { text: "India Compliance account", link: "/docs/getting-started/india_compliance_account" },
                { text: "Versions", link: "/docs/versions" },
            ]
        },
        {
            text: "Set up",
            collapsible: true,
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
            collapsible: true,
            items: [
                { text: "Sales transactions", link: "/docs/configuration/sales_transaction" },
                { text: "Purchase transactions", link: "/docs/configuration/purchase_transaction" },
                { text: "ITC claim period", link: "/docs/gst-reports/itc_claim_period" },
                { text: "Other GST transactions", link: "/docs/configuration/other_transaction" },
                { text: "Out of scope of GST", link: "/docs/configuration/out_of_scope_of_gst" },
                { text: "Input service distribution", link: "/docs/configuration/input_service_distribution" },
                { text: "Generate an e-Invoice", link: "/docs/ewaybill-and-einvoice/generating_e_invoice" },
                { text: "Generate an e-Waybill", link: "/docs/ewaybill-and-einvoice/generating_e_waybill" },
                { text: "Lower deduction certificate", link: "/docs/miscellaneous/lower_deduction_certificate" },
            ]
        },
        {
            text: "Returns",
            collapsible: true,
            collapsed: true,
            items: [
                { text: "GSTR-1", link: "/docs/gst-reports/gstr1" },
                { text: "GSTR-3B", link: "/docs/gst-reports/gstr3b" },
                { text: "GSTR-9", link: "/docs/gst-reports/gstr9" },
            ]
        },
        {
            text: "Reconciliation",
            collapsible: true,
            collapsed: true,
            items: [
                { text: "Reconcile purchases", link: "/docs/purchase-reconciliation/reconciling_purchase" },
                { text: "Auto reconcile", link: "/docs/purchase-reconciliation/auto_reconcile" },
                { text: "Invoice Management System", link: "/docs/gst-reports/gst_ims" },
            ]
        },
        {
            text: "Reports and checks",
            collapsible: true,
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
            collapsible: true,
            collapsed: true,
            items: [
                { text: "GST errors on invoices", link: "/docs/miscellaneous/transaction_validations" },
                { text: "e-Invoice and e-Waybill errors", link: "/docs/ewaybill-and-einvoice/troubleshooting" },
                { text: "GST returns errors", link: "/docs/gst-reports/troubleshooting" },
            ]
        },
        {
            text: "Developer guide",
            collapsible: true,
            collapsed: true,
            items: [
                { text: "Multi-site setup", link: "/docs/developer-guide/multi-site-setup" },
                { text: "Migrating from v13", link: "/docs/developer-guide/migrating-from-v13" },
                { text: "Sandbox", link: "/docs/developer-guide/sandbox" },
                { text: "e-Invoice QR", link: "/docs/developer-guide/e_invoice_qr" },
            ]
        },
    ];
}
