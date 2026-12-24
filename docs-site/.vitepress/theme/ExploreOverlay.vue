<!-- SPDX-License-Identifier: EPL-2.0 -->
<script setup lang="ts">
/**
 * A dialog that fills most of the window with the playground's graph in
 * @knowvah/dot-explorer: pan, zoom, search and details. The viewer (WebGL) and its worker
 * load only when this opens, so readers who never explore do not download them.
 */
import { onBeforeUnmount, onMounted, ref } from 'vue';
import { parse, render, type EngineName } from '@knowvah/dot-engine';
import type { Explorer } from '@knowvah/dot-explorer';

const props = defineProps<{
  source: string;
  engine: EngineName;
  label: string;
  closeLabel: string;
  loadingLabel: string;
}>();
const emit = defineEmits<{ close: [] }>();

const dialog = ref<HTMLDialogElement | null>(null);
const viewer = ref<HTMLElement | null>(null);
const loading = ref(true);
const error = ref('');
let explorer: Explorer | undefined;
let closed = false;

/** The layout as xdot: the explorer draws that exactly as the SVG shows it. */
function xdot(): ArrayBuffer {
  const text = render(parse(props.source), 'xdot', { engine: props.engine });
  return new TextEncoder().encode(text).buffer;
}

async function open(): Promise<void> {
  const [{ createExplorer }, { default: DotWorker }] = await Promise.all([
    import('@knowvah/dot-explorer'),
    import('@knowvah/dot-explorer/worker?worker'),
  ]);
  if (closed || !viewer.value) return;
  const graph = xdot();
  // It shows its own errors, such as a browser without WebGL2.
  explorer = createExplorer(viewer.value, { createWorker: () => new DotWorker() });
  await explorer.open(graph);
  // So that its keys, such as Ctrl+F, work at once.
  viewer.value?.querySelector<HTMLElement>('[role="application"]')?.focus();
}

onMounted(async () => {
  dialog.value?.showModal();
  document.documentElement.style.overflow = 'hidden'; // the page behind must not scroll
  try {
    await open();
  } catch (e) {
    error.value = e instanceof Error ? e.message : String(e);
  } finally {
    loading.value = false;
  }
});

onBeforeUnmount(() => {
  closed = true;
  document.documentElement.style.overflow = '';
  explorer?.dispose();
});
</script>

<template>
  <Teleport to="body">
    <dialog
      ref="dialog"
      class="gv-explore"
      :aria-label="props.label"
      @close="emit('close')"
      @click.self="dialog?.close()"
    >
      <div class="gv-explore-card">
        <header class="gv-explore-head">
          <span>{{ props.label }}</span>
          <button type="button" :aria-label="props.closeLabel" @click="dialog?.close()">✕</button>
        </header>
        <pre v-if="error" class="gv-explore-error" role="alert">{{ error }}</pre>
        <p v-else-if="loading" class="gv-explore-loading" role="status">{{ props.loadingLabel }}</p>
        <div v-show="!error" ref="viewer" class="gv-explore-viewer"></div>
      </div>
    </dialog>
  </Teleport>
</template>

<style scoped>
.gv-explore {
  width: 94vw;
  height: 92vh;
  max-width: none;
  max-height: none;
  margin: auto;
  padding: 0;
  border: 1px solid var(--vp-c-divider);
  border-radius: 12px;
  overflow: hidden;
  background: var(--vp-c-bg);
  color: var(--vp-c-text-1);
}
.gv-explore::backdrop {
  background: rgba(0, 0, 0, 0.66);
}
.gv-explore-card {
  display: flex;
  flex-direction: column;
  height: 100%;
}
.gv-explore-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 8px 14px;
  border-bottom: 1px solid var(--vp-c-divider);
  font-size: 14px;
}
.gv-explore-head button {
  padding: 4px 8px;
  border-radius: 6px;
  color: var(--vp-c-text-2);
  font-size: 16px;
  line-height: 1;
}
.gv-explore-head button:hover {
  background: var(--vp-c-default-soft);
  color: var(--vp-c-text-1);
}
.gv-explore-viewer {
  position: relative;
  flex: 1;
  min-height: 0;
  background: #fff;
}
.gv-explore-loading,
.gv-explore-error {
  margin: 0;
  padding: 12px 14px;
  font-size: 14px;
}
.gv-explore-error {
  color: var(--vp-c-danger-1);
  white-space: pre-wrap;
}
</style>
