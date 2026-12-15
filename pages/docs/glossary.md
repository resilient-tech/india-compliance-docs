---
description: Short meanings of the GST terms used in the India Compliance docs, such as ITC, IRN, RCM, IMS, GSTR-2B and ISD.

og_title: Glossary - India Compliance Documentation
og_url: https://docs.indiacompliance.app/docs/glossary
---

<script setup>
import glossary from '../.vitepress/theme/glossary.json'
</script>

# Glossary

Short meanings of the GST terms these docs use. A term with a dashed underline on any page opens the same meaning in place.

This page is for writers. It shows when you run `yarn docs:dev`, and it is left out of the published site.

<dl class="glossary">
  <template v-for="(term, key) in glossary" :key="key">
    <dt :id="key">{{ term.name }}</dt>
    <dd>{{ term.means }}</dd>
  </template>
</dl>
