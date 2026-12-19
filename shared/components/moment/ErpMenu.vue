<script setup lang="ts">
import { inject } from 'vue'
import { ringTarget } from './types'
import './erp.css'

const props = defineProps<{ items: string[]; k: string }>()
const ring = inject(ringTarget, undefined)
// Each item is <menu k>-<n>, counting from 1, so a script can click it.
const itemK = (i: number) => `${props.k}-${i + 1}`
</script>

<template>
  <div class="erp-menu" :data-k="k" :data-ring="ring?.value === k ? '' : undefined">
    <div v-for="(item, i) in items" :key="item" class="erp-menu-item" :data-k="itemK(i)" :data-ring="ring?.value === itemK(i) ? '' : undefined">{{ item }}</div>
  </div>
</template>
