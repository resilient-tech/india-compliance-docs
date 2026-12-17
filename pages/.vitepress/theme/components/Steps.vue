<template>
  <div role="list" class="steps">
    <slot></slot>
  </div>
</template>

<style scoped>
.steps {
  margin: 2.5rem 0 2.5rem 0.875rem;
  counter-reset: number 0;
}
</style>
