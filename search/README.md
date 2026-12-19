# Docs search

The search box on docs.indiacompliance.app uses Algolia: app `RFULW5EJJD`, index `indiacompliance`. Its setup lives in this folder. Change it here, not in the Algolia dashboard: the next push replaces what you change there.

| File | What it sets |
| --- | --- |
| `crawler.config.mjs` | The crawler: which pages it reads, the selectors for each record, and the page rank of each kind of page. It holds no key; the crawler keeps its own. |
| `settings.json` | The index settings: searchable attributes, ranking, typo rules. A record's own heading ranks first: a page's title and sidebar label, or a section's heading. Then the sidebar group, the page title, the other headings and the text. |
| `synonyms.json` | The synonyms kept by hand. |

`scripts/build_synonyms.mjs` adds two kinds of synonyms to the hand-kept ones:

- Each term in `pages/.vitepress/theme/glossary.json` named as "ABBR (full term)" gives `abbr` ↔ `full term`, with objectID `syn-<glossary key>`.
- Each coded heading on an error page, such as "2150: Duplicate IRN", gives the one-way synonym `duplicate irn` → `2150`, with objectID `syn-code-2150`. A new error heading needs no Algolia edit.

## What pushes it

- **Search push** (`.github/workflows/search-push.yml`) runs after a merge to `main` that changes this folder, the glossary or an error page. It builds the site, then `scripts/push_search.mjs` pushes the settings and all synonyms, and replaces every synonym on the index. It sends the crawler config, and starts a recrawl, only when the config differs from the live one.
- **Docs checks** runs `node scripts/push_search.mjs --check` on every pull request. A bad file fails there, before the merge.
- **Search check** recrawls each night when a page changed. It checks that each error code and message finds its heading, that each sidebar page is the first hit for its sidebar label and for its title, and that each `##` heading on those pages is the first hit for its own text. It skips a `##` heading that more than one page has, such as "If something goes wrong". A `##` heading may instead land on its own page's title when that title has all its words. The few that go to another page by design are listed, with the reason, in `elsewhere` in `scripts/check_search.mjs`.
- **Search report** updates the issue "Docs searches with no results" every Monday with the past week's searches that found nothing.

## Add a synonym

1. Add an entry to `synonyms.json`. Words are lowercase.

   ```json
   { "objectID": "syn-gstr-4", "type": "synonym", "synonyms": ["gstr-4", "gstr 4", "gstr4"] }
   ```

   Use `"type": "onewaysynonym"` with an `input` when only one direction makes sense: a search for the input also finds the synonyms, and not the other way round. To add words to a glossary synonym, use its objectID, for example `syn-itc`.

2. Run the check against a build:

   ```bash
   yarn docs:build
   node scripts/push_search.mjs --check
   ```

3. Open a pull request. The push runs after the merge.

## Secrets

| Secret | Used by | Needs |
| --- | --- | --- |
| `ALGOLIA_API_KEY` | Search push | The `settings` and `editSettings` ACLs on the index |
| `CRAWLER_USER_ID`, `CRAWLER_API_KEY` | Search push, Search check | The crawler API credentials from the Algolia crawler settings |
| `ALGOLIA_ANALYTICS_KEY` | Search report | The `analytics` ACL. Without it, the report uses `ALGOLIA_API_KEY` |
