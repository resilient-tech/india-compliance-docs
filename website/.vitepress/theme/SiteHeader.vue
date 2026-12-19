<script setup lang="ts">
import Mark from '../../../shared/components/Mark.vue'
import { NAV } from '../links.mjs'
</script>

<template>
  <header class="site-header">
    <div class="site-header-inner wrap">
      <a class="site-brand" href="/"><Mark :size="18" name /></a>
      <nav class="site-nav" aria-label="Main">
        <ul role="list">
          <li v-for="link in NAV" :key="link.href" :class="{ wide: link.wide }"><a :href="link.href">{{ link.text }}</a></li>
        </ul>
      </nav>
      <a class="button site-start" href="/#start">Get started</a>
    </div>
  </header>
</template>
