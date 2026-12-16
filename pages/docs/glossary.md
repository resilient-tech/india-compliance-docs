---
description: Short meanings of the GST terms used in the India Compliance docs, such as ITC, IRN, RCM, IMS, GSTR-2B and ISD.

og_title: Glossary - India Compliance Documentation
og_url: https://docs.indiacompliance.app/docs/glossary
---

<script setup>
import glossary from '../.vitepress/theme/glossary.json'
</script>

# Glossary

This page is for writers. It lists the GST terms that these docs use, with a short meaning for each term. On a user page, a term has a dashed underline. The reader clicks the term to see the same meaning.

You see this page only when you run `yarn docs:dev`. It is not on the published site. To add or change a term, edit `pages/.vitepress/theme/glossary.json`.

<dl class="glossary">
  <template v-for="(term, key) in glossary" :key="key">
    <dt :id="key">{{ term.name }}</dt>
    <dd>{{ term.means }}</dd>
  </template>
</dl>
