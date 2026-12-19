<script setup lang="ts">
import { DOCS } from '../links.mjs'
</script>

<template>
  <section class="not-found wrap">
    <p class="eyebrow">404</p>
    <h1>This page has moved or never existed.</h1>
    <p>India Compliance adds GST to ERPNext. Start from the home page, or look for the task in the docs.</p>
    <p class="actions">
      <a class="button" href="/">Go to the home page</a>
      <a class="link-arrow" :href="`${DOCS}/docs/getting-started/introduction`">Read the docs</a>
    </p>
  </section>
</template>
