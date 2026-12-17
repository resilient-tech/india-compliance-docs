<script setup lang="ts">
import type { Author } from '../../composables/blog.data'
import { avatarUrl } from '../../composables/useBlog'

withDefaults(defineProps<{ author: Author, size?: number, eager?: boolean }>(), { size: 24, eager: false })
</script>

<template>
  <!-- Empty alt: the author's name always sits next to the photo. -->
  <img
    v-if="author.avatar"
    class="blog-avatar"
    :src="avatarUrl(author.avatar)"
    alt=""
    :width="size"
    :height="size"
    :loading="eager ? 'eager' : 'lazy'"
    decoding="async"
  >
  <span v-else class="blog-avatar blog-avatar-initials" :style="{ '--size': `${size}px` }" aria-hidden="true">
    {{ author.initials }}
  </span>
</template>
