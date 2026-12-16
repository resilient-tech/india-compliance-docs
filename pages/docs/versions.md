---
description: Which versions of India Compliance these docs cover, and each place where version 15 looks or is named differently from version 16.

og_title: Versions - India Compliance Documentation
og_url: https://docs.indiacompliance.app/docs/versions
---

<script setup>
import { useData } from 'vitepress'
import { data } from '../.vitepress/theme/composables/changes.data.ts'

const { theme } = useData()
const [latest, ...older] = theme.value.versions
const changed = [...new Set(data.map((change) => change.v))].sort((a, b) => b - a)
</script>

# Versions

These docs describe version {{ latest }}. Version {{ older.join(' and version ') }} gets the same features, and each page tells you where a screen or a name differs there.

**Version 14 is no longer supported.** Upgrade to version {{ older.at(-1) }} or {{ latest }} to keep getting fixes and law changes.

<template v-for="v in changed" :key="v">
  <h2 :id="`v${v}`">Changed in version {{ v }}</h2>
  <ul>
    <li v-for="change in data.filter((change) => change.v === v)" :key="change.url + change.text">
      <a :href="change.url">{{ change.title }}</a>: {{ change.text }}
    </li>
  </ul>
</template>

For every code change in a release, read the [release notes on GitHub](https://github.com/resilient-tech/india-compliance/releases).
