<!-- SPDX-License-Identifier: EPL-2.0 -->
<script setup lang="ts">
/**
 * The box under an editor that says what is wrong with the text: red when it
 * cannot be drawn, amber when it is drawn with warnings. The live region stays
 * in the page, so that screen readers announce a new message.
 */
defineProps<{
  heading: string;
  messages: readonly string[];
  failed: boolean;
  /** Said below the messages, such as that the drawing is an older one. */
  note?: string;
}>();
</script>

<template>
  <div role="status" class="draw-messages">
    <div v-if="messages.length > 0" class="dm-box" :class="{ failed }">
      <p class="dm-heading">{{ heading }}</p>
      <pre v-for="message in messages" :key="message" class="dm-message">{{ message }}</pre>
      <p v-if="note" class="dm-note">{{ note }}</p>
    </div>
  </div>
</template>

<style scoped>
.dm-box {
  max-height: 14rem;
  overflow: auto;
  padding: 0.6rem 0.75rem;
  border-top: 1px solid var(--vp-c-divider);
  border-left: 4px solid var(--vp-c-warning-1);
  background: var(--vp-c-warning-soft);
  color: var(--vp-c-text-1);
  font-size: 0.85rem;
  line-height: 1.5;
}
.dm-box.failed {
  border-left-color: var(--vp-c-danger-1);
  background: var(--vp-c-danger-soft);
}
.dm-heading {
  margin: 0;
  font-weight: 600;
}
.dm-message {
  margin: 0.25rem 0 0;
  font-size: 0.8rem;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}
.dm-note {
  margin: 0.25rem 0 0;
}
</style>
