<!-- SPDX-License-Identifier: EPL-2.0 -->
<script setup lang="ts">
/**
 * A small live sample: DOT text on the left, its drawing on the right. Pages
 * write it as a ```dot sample fence (../sample-fence.ts). It draws when it
 * comes near the window, so a page with a dozen samples opens fast. Without
 * JavaScript the textarea, which the server renders, still shows the text.
 */
import { computed, onBeforeUnmount, onMounted, ref, useId } from 'vue';
import { useData } from 'vitepress';
import { scopeSvgIds } from '../sample-fence';
import { pickStrings } from './strings';
import { useDotEditor } from './use-dot-editor';
import DrawMessages from './DrawMessages.vue';

/** How far below the window a sample starts to draw. */
const LOAD_MARGIN = '200px';
const MIN_ROWS = 4;
const MAX_ROWS = 24;

const props = defineProps<{
  /** DOT text, percent-encoded by the fence rule. */
  source: string;
  engine: string;
}>();

const { lang, theme } = useData();
const t = computed(() => pickStrings(lang.value, theme.value.componentsByLang));

const original = decodeURIComponent(props.source);
const text = ref(original);
const engine = computed(() => props.engine);
const { svg, failed, messages, highlighted, overlaid, highlightEl, syncScroll, start } =
  useDotEditor(text, engine);

const scope = `${useId()}-`;
const drawing = computed(() => scopeSvgIds(svg.value, scope));

const input = ref<HTMLTextAreaElement | null>(null);

/** The button disappears with the reset, so the focus goes back to the text. */
function reset(): void {
  text.value = original;
  input.value?.focus();
}

const rows = Math.min(MAX_ROWS, Math.max(MIN_ROWS, original.split('\n').length));

const root = ref<HTMLElement | null>(null);
let observer: IntersectionObserver | undefined;

onMounted(() => {
  observer = new IntersectionObserver(
    (entries) => {
      if (!entries.some((e) => e.isIntersecting)) return;
      observer?.disconnect();
      void start();
    },
    { rootMargin: LOAD_MARGIN },
  );
  if (root.value) observer.observe(root.value);
});
onBeforeUnmount(() => observer?.disconnect());
</script>

<template>
  <div ref="root" class="dot-sample">
    <div class="ds-editor">
      <div
        ref="highlightEl"
        class="ds-highlight"
        aria-hidden="true"
        v-html="highlighted"
      ></div>
      <textarea
        ref="input"
        v-model="text"
        class="ds-input"
        :class="{ overlaid }"
        :rows="rows"
        spellcheck="false"
        autocapitalize="off"
        autocomplete="off"
        :aria-label="t.dotSource"
        @scroll="syncScroll"
      ></textarea>
      <button
        v-if="text !== original"
        type="button"
        class="ds-reset"
        @click="reset"
      >
        {{ t.reset }}
      </button>
    </div>
    <div class="ds-output">
      <div
        class="ds-svg"
        :class="{ old: failed }"
        role="group"
        :aria-label="t.renderedSvg"
        v-html="drawing"
      ></div>
    </div>
    <DrawMessages
      class="ds-messages"
      :heading="failed ? t.renderFailed : t.drawnWithWarnings"
      :messages="messages"
      :failed="failed"
      :note="failed && svg ? t.oldDrawing : undefined"
    />
  </div>
</template>

<style scoped>
.dot-sample {
  display: grid;
  grid-template-columns: 1fr 1fr;
  border: 1px solid var(--vp-c-divider);
  border-radius: 8px;
  overflow: hidden;
  margin: 1rem 0;
}

/* The highlighted layer sits behind a transparent textarea. Both must share
   identical text metrics so the caret lines up with the painted glyphs. */
.ds-editor {
  position: relative;
  border-right: 1px solid var(--vp-c-divider);
  background: var(--vp-c-bg);
}
.ds-editor:focus-within {
  box-shadow: inset 0 0 0 2px var(--vp-c-brand-1);
}
.ds-highlight,
.ds-input {
  margin: 0;
  padding: 0.75rem;
  font-family: var(--vp-font-family-mono);
  font-variant-ligatures: none; /* show -> and =<< as the characters to type */
  font-size: 0.8rem;
  line-height: 1.5;
  tab-size: 4;
  white-space: pre;
  word-wrap: normal;
  overflow-wrap: normal;
  border: none;
}
.ds-highlight {
  position: absolute;
  inset: 0;
  overflow: hidden;
  pointer-events: none;
}
.ds-highlight :deep(pre.shiki) {
  margin: 0;
  padding: 0;
  background: transparent !important;
  font: inherit;
}
.ds-input {
  position: relative;
  display: block;
  width: 100%;
  height: 100%;
  resize: none;
  outline: none; /* .ds-editor:focus-within shows the focus */
  background: transparent;
  color: var(--vp-c-text-1); /* visible until the highlight layer paints */
  caret-color: var(--vp-c-text-1);
  overflow: auto;
}
.ds-input.overlaid {
  color: transparent; /* text is shown by the layer behind; keep the caret */
}
.ds-reset {
  position: absolute;
  right: 0.5rem;
  bottom: 0.5rem;
  border: 1px solid var(--vp-c-divider);
  border-radius: 4px;
  padding: 0.1rem 0.5rem;
  font-size: 0.8rem;
  background: var(--vp-c-bg);
  color: var(--vp-c-text-1);
  cursor: pointer;
}
.ds-reset:hover {
  border-color: var(--vp-c-brand-1);
  color: var(--vp-c-brand-1);
}
.ds-output {
  min-width: 0;
  padding: 0.75rem;
  background: #fff;
}
.ds-svg {
  text-align: center;
}
.ds-svg :deep(svg) {
  display: inline-block;
  max-width: 100%;
  height: auto;
}
/* The whole shape shows the tooltip and is the link, also one without a fill. */
.ds-svg :deep(:is(.node, .cluster) a > *) {
  pointer-events: all;
}
.ds-svg.old {
  opacity: 0.35;
}
.ds-messages {
  grid-column: 1 / -1;
}
@media (max-width: 640px) {
  .dot-sample {
    grid-template-columns: 1fr;
  }
  .ds-editor {
    border-right: none;
    border-bottom: 1px solid var(--vp-c-divider);
  }
}
</style>

<style>
/* UNSCOPED on purpose; Playground.vue explains why. */
.dot-sample .ds-highlight .shiki,
.dot-sample .ds-highlight .shiki span {
  color: var(--shiki-light);
}
html.dark .dot-sample .ds-highlight .shiki,
html.dark .dot-sample .ds-highlight .shiki span {
  color: var(--shiki-dark);
}
</style>
