<script setup lang="ts">
import { withBase } from 'vitepress'
import { useBlog } from '../../composables/useBlog'
import Byline from './Byline.vue'
import PostMeta from './PostMeta.vue'

const { post } = useBlog()
</script>

<template>
  <header v-if="post" class="blog-header blog-post-header">
    <nav class="blog-crumb" aria-label="Breadcrumb">
      <a :href="withBase('/blog/')">Blog</a>
    </nav>
    <h1>{{ post.title }}</h1>
    <PostMeta :post="post" />
    <p class="blog-lede">{{ post.description }}</p>
    <Byline :post="post" eager />
    <p v-if="post.appliesTo || post.lawAsOf" class="blog-scope">
      <span v-if="post.appliesTo">Applies to {{ post.appliesTo }}</span>
      <span v-if="post.appliesTo && post.lawAsOf" aria-hidden="true"> · </span>
      <span v-if="post.lawAsOf">GST rules as of <time :datetime="post.lawAsOf.iso">{{ post.lawAsOf.text }}</time></span>
    </p>
    <div v-if="post.outdated" class="custom-block warning blog-outdated">
      <p class="custom-block-title">This post is out of date</p>
      <p>
        {{ post.outdated.reason }}
        <a v-if="post.outdated.link" :href="withBase(post.outdated.link)">Read the current guide</a>
      </p>
    </div>
    <p v-else-if="post.stale" class="blog-stale">
      Published more than a year ago, so it may not show the current GST rules or screens.
      <template v-if="post.relatedDocs.length">
        For the current steps, see
        <a :href="withBase(post.relatedDocs[0].link)">{{ post.relatedDocs[0].section || post.relatedDocs[0].title }}</a>.
      </template>
    </p>
  </header>
</template>
