// What's new: the home page shows the first 4, and /whats-new shows all of them.
// Add an entry when a release ships a change that a user sees, or when a GST rule or the GST Portal changes. Newest first.
// In: law and portal changes (a new rule, a rate change, a due-date extension, a GSTN advisory, a changed form), India Compliance
// features that users see, behaviour changes the reader must act on, and features removed or replaced.
// Out: bug fixes, internal work and docs-only changes. A fix goes in only if users had to work around it, such as a wrong amount in a return.
// date: the day the release came out. kind: law (a GST rule), portal (a government portal) or app (India Compliance).
// from: the day a change starts, when that is later than the release. source: the notification or advisory for a law or portal change.
// link: the docs page; leave it out when there is none.
export default [
    {
        date: '2026-12-07',
        kind: 'law',
        title: 'e-Invoice for reverse charge self-invoices',
        summary: 'A self-invoice for a reverse charge purchase needs an IRN. You can generate it from the Purchase Invoice, and e-Invoice Summary shows the ones still to do.',
        from: '2027-01-01',
        source: 'Rule 48(4) of the CGST Rules, Notification 04/2026-Central Tax of 26 October 2026',
        link: '/docs/ewaybill-and-einvoice/generating_e_invoice',
        release: '15.34.0 and 16.12.0',
    },
    {
        date: '2026-12-07',
        kind: 'app',
        title: 'GSTR-3B shows as filed from the GST Portal',
        summary: 'The GSTR-3B Report has no Mark as Filed button now. A period shows as filed when the GST Portal lists it. Periods that you marked before stay as they are.',
        link: '/docs/gst-reports/gstr3b',
        release: '15.34.0 and 16.12.0',
    },
    {
        date: '2026-12-07',
        kind: 'app',
        title: 'GSTR-1: Mark as Unfiled is now Back to Upload',
        summary: 'The button resets the status in ERPNext only. It changes nothing on the GST Portal.',
        link: '/docs/gst-reports/gstr1',
        release: '15.34.0 and 16.12.0',
    },
    {
        date: '2026-11-27',
        kind: 'portal',
        title: 'e-Waybill numbers change to 14 digits',
        summary: 'The e-Waybill portal issues 14-digit numbers. Mark as Generated accepts a number with 12 or 14 digits.',
        from: '2027-01-01',
        source: 'GSTN advisory of 4 November 2026',
        link: '/docs/ewaybill-and-einvoice/generating_e_waybill',
        release: '15.33.2 and 16.11.2',
    },
    {
        date: '2026-11-18',
        kind: 'app',
        title: 'e-Invoice and e-Waybill retry when the portal is slow',
        summary: 'A request stops after 30 seconds with no reply. The invoice goes to Auto-Retry, and India Compliance sends it again later.',
        link: '/docs/ewaybill-and-einvoice/troubleshooting',
        release: '15.33.1 and 16.11.1',
    },
    {
        date: '2026-10-27',
        kind: 'app',
        title: 'Export GSTR-2A and GSTR-2B as the GST Portal Excel',
        summary: 'A new tool gets GSTR-2A or GSTR-2B from the GST Portal, shows a summary, and exports the same Excel file as the portal. You can export many months together.',
        link: '/docs/gst-reports/gst_return_export',
        release: '15.33.0 and 16.11.0',
    },
    {
        date: '2026-09-24',
        kind: 'app',
        title: 'Distribute input tax credit with ISD invoices',
        summary: 'A head office that is an Input Service Distributor can pass common input tax credit to its branches.',
        link: '/docs/configuration/input_service_distribution',
        release: '15.32.0 and 16.10.0',
    },
    {
        date: '2026-09-01',
        kind: 'app',
        title: 'e-Waybill from an Asset Movement',
        summary: 'You can generate an e-Waybill when you move an asset.',
        link: '/docs/ewaybill-and-einvoice/generating_e_waybill#e-waybill-for-asset-movement',
        release: '16.9.0',
    },
    {
        date: '2026-07-29',
        kind: 'portal',
        title: 'IMS asks for the ITC reduction on a credit note',
        summary: 'When you accept a credit note in IMS, the GST Portal asks how much input tax credit you reverse. India Compliance sends full, part or no reversal when you save.',
        link: '/docs/gst-reports/gst_ims',
        release: '15.31.0 and 16.8.0',
    },
    {
        date: '2026-07-03',
        kind: 'app',
        title: 'e-Waybill for job work that you return',
        summary: 'You can generate an e-Waybill from a Subcontracting Inward stock entry, when you send finished goods or raw material back to the customer.',
        link: '/docs/ewaybill-and-einvoice/generating_e_waybill',
        release: '16.7.0',
    },
    {
        date: '2026-06-04',
        kind: 'app',
        title: 'Choose the GSTR-1 sections to download',
        summary: 'The GSTR-1 export lets you pick the sections for the JSON and Excel files. India Compliance keeps your choice for the next time.',
        link: '/docs/gst-reports/gstr1',
        release: '15.30.0 and 16.6.0',
    },
]

export const KINDS = { law: 'GST rule', portal: 'Government portal', app: 'India Compliance' }

// The id of an entry on /whats-new, which the feed links to. The date keeps two entries with one title apart.
export function anchor(entry) {
    return `${entry.date}-${entry.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}`
}
