<script setup lang="ts">
import { computed, inject } from 'vue'
import { openParts, ringTarget } from './types'
import './erp.css'

const props = defineProps<{ items: string[]; k: string }>()
const ring = inject(ringTarget, undefined)
const open = inject(openParts, undefined)
const ringOn = computed(() => ring?.value)
const isOpen = computed(() => open?.value.menus.has(props.k))
// Each item is <menu k>-<n>, counting from 1, so a script can click it.
const itemK = (i: number) => `${props.k}-${i + 1}`
</script>

<template>
  <div class="erp-menu" :data-k="k" :data-ring="ringOn === k ? '' : undefined" :data-open="isOpen ? '' : undefined">
    <div v-for="(item, i) in items" :key="item" class="erp-menu-item" :data-k="itemK(i)" :data-ring="ringOn === itemK(i) ? '' : undefined" data-value>{{ item }}</div>
  </div>
</template>
