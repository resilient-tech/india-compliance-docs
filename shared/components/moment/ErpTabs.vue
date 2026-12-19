<script setup lang="ts">
import './erp.css'

withDefaults(defineProps<{ tabs: string[]; active?: number }>(), { active: 0 })
</script>

<template>
  <div class="erp-tabs">
    <span v-for="(tab, i) in tabs" :key="tab" class="erp-tab" :class="{ 'is-active': i === active }">{{ tab }}</span>
  </div>
</template>
