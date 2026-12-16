---
description: The versions of India Compliance that these docs cover, and each feature that a version adds or removes.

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

These docs describe version {{ latest }}. Version {{ older.join(' and version ') }} gets the same new features. Below is what each version adds or removes.

**Version 14 is no longer supported.** To get corrections and changes in the law, upgrade to version {{ older.at(-1) }} or {{ latest }}.

<template v-for="v in changed" :key="v">
  <h2 :id="`v${v}`">Changed in version {{ v }}</h2>
  <ul>
    <li v-for="change in data.filter((change) => change.v === v)" :key="change.url + change.text">
      <a :href="change.url">{{ change.title }}</a>: {{ change.text }}
    </li>
  </ul>
</template>

To see every change in a release, read the [release notes on GitHub](https://github.com/resilient-tech/india-compliance/releases).
