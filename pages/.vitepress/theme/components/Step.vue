<script setup>
defineProps({
  title: String,
});
</script>

<template>
  <div role="listitem" class="step">
    <div class="line"></div>
    <div class="body">
      <h4 class="title">
        {{ title || "Default Title" }}
      </h4>
      <div class="text">
        <slot> <i>No description provided.</i> </slot>
      </div>
    </div>
  </div>
</template>

<style scoped>
.step {
  position: relative;
  display: flex;
  align-items: flex-start;
  padding-bottom: 1.5rem;
}

.step::before {
  counter-increment: number;
  content: counter(number);
  width: 1.75rem;
  height: 1.75rem;
  flex-shrink: 0;
  border-radius: 0.375rem;
  background-color: var(--vp-button-alt-bg);
  color: var(--vp-c-text-1);
  font-weight: 600;
  font-size: 0.875rem;
  display: flex;
  align-items: center;
  justify-content: center;
}

.line {
  position: absolute;
  top: 2.25rem;
  left: 0.9rem;
  width: 1px;
  height: calc(100% - 2.75rem);
  background-color: var(--vp-c-divider);
}

/* The last step's line fades out, since nothing follows it. */
.step:last-child .line {
  background: linear-gradient(to bottom, var(--vp-c-divider), transparent);
}

.body {
  width: 100%;
  overflow: hidden;
  padding-left: 3rem;
  padding-right: 1px;
}

.title {
  font-weight: 500;
  color: var(--vp-c-text-1);
}

.text {
  color: var(--vp-c-text-2);
}
</style>
