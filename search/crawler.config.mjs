// The Algolia crawler config for docs.indiacompliance.app, pushed by scripts/push_search.mjs.
// appId and apiKey are left out: the push keeps the ones the crawler already has.

import { readFileSync } from 'node:fs'

const site = 'https://docs.indiacompliance.app'
export const indexName = 'indiacompliance'

// The crawler runs only the source text of an extractor, so each one is written out whole.
function extractor({ lvl0Selector, lvl0Default, pageRank }) {
    return {
        __type: 'function',
        source: `({ $, helpers }) => {
  // Glossary popovers repeat a definition inside every sentence that uses the term.
  $(".term-card").remove();
  // The permalink after each heading would end its text with a zero-width space.
  $(".vp-doc .header-anchor").remove();
  // The page's sidebar label, so a search for it finds the page when the title uses other words.
  const sidebar = $(".VPSidebarItem.level-1.is-active > .item a .text bdi").first().text().trim();
  const records = helpers.docsearch({
    recordProps: {
      // Search shows each hit under the page's sidebar group.
      lvl0: { selectors: ${JSON.stringify(lvl0Selector)}, defaultValue: ${JSON.stringify(lvl0Default)} },
      lvl1: ".vp-doc h1",
      lvl2: ".vp-doc h2",
      lvl3: ".vp-doc h3",
      lvl4: ".vp-doc h4",
      lvl5: ".vp-doc h5",
      lvl6: ".vp-doc h6",
      content: ".vp-doc p, .vp-doc li, .vp-doc td",
      pageRank: ${JSON.stringify(String(pageRank))},
    },
    aggregateContent: true,
    recordVersion: "v3",
  });
  // Only the title record carries it; on every record, a page would crowd out better matches elsewhere.
  for (const record of records) if (sidebar && record.type === "lvl1") record.sidebar = sidebar;
  // Every record repeats the page title in hierarchy.lvl1, so a section whose own heading matches the search
  // ranked below other sections of a page whose title shares a word. Each heading record gets its own text here.
  for (const record of records) if (record.type !== "content") record.heading = record.hierarchy[record.type];
  return records;
}`,
    }
}

const sidebarGroup = 'section.VPSidebarItem.has-active h2.text'
const errorPages = [`${site}/docs/**/troubleshooting*`, `${site}/docs/miscellaneous/transaction_validations*`]

export default {
    rateLimit: 8,
    maxDepth: 10,
    maxUrls: 5000,
    startUrls: [`${site}/`],
    renderJavaScript: false,
    sitemaps: [`${site}/sitemap.xml`],
    ignoreCanonicalTo: false,
    discoveryPatterns: [`${site}/**`],
    schedule: 'at 16:43 on Thursday',
    // A crawl that would drop more than 30 percent of the records stops before it replaces the index.
    safetyChecks: { beforeIndexPublishing: { maxLostRecordsPercentage: 30 } },
    // Used only when the crawler creates the index; search/settings.json sets the live index.
    initialIndexSettings: { [indexName]: JSON.parse(readFileSync(new URL('settings.json', import.meta.url), 'utf8')) },
    actions: [
        // pageRank orders equal matches: other docs pages first, then error pages, then blog posts.
        {
            indexName,
            pathsToMatch: errorPages,
            recordExtractor: extractor({ lvl0Selector: sidebarGroup, lvl0Default: 'Troubleshooting', pageRank: 5 }),
        },
        {
            indexName,
            // The home page is the Introduction.
            pathsToMatch: [`${site}/`, `${site}/docs/**`, ...errorPages.map((path) => `!${path}`)],
            recordExtractor: extractor({ lvl0Selector: sidebarGroup, lvl0Default: 'Documentation', pageRank: 10 }),
        },
        {
            indexName,
            pathsToMatch: [`${site}/blog/posts/**`],
            recordExtractor: extractor({ lvl0Selector: '', lvl0Default: 'Blog', pageRank: 1 }),
        },
    ],
}
