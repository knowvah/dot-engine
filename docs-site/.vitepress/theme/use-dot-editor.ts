// SPDX-License-Identifier: EPL-2.0
/**
 * What the playground and the small samples share: DOT text that redraws as
 * the reader types, with highlighting painted behind a transparent textarea.
 */
import { onBeforeUnmount, ref, watch, type Ref } from 'vue';
// Aliased in .vitepress/config.ts to the real engine source (src/index.ts),
// so the docs always run the library exactly as shipped.
import { agseterrf, renderSvg } from '@knowvah/dot-engine';
// Client-side DOT syntax highlighting, reusing the SAME grammar the docs code
// blocks use (single source of truth). Shiki runs in the browser here over a
// transparent-textarea overlay with its pure-JS regex engine (no WASM); the
// plain textarea still works if it fails to load (progressive enhancement).
import { createHighlighterCore, type HighlighterCore } from 'shiki/core';
import { createJavaScriptRegexEngine } from 'shiki/engine/javascript';
import githubLight from '@shikijs/themes/github-light';
import githubDark from '@shikijs/themes/github-dark';
import { dotLang } from '../dot.tmLanguage';
import { drawWithMessages } from './draw-messages';

const RENDER_DELAY_MS = 250;

let shared: Promise<HighlighterCore> | undefined;

/** One highlighter for every editor on the page. */
function sharedHighlighter(): Promise<HighlighterCore> {
  shared ??= createHighlighterCore({
    themes: [githubLight, githubDark],
    langs: [dotLang],
    // Pure-JS regex engine: the DOT grammar is simple enough that the
    // JavaScript engine covers it fully, and it keeps the site's
    // no-WASM promise (the Oniguruma engine ships a .wasm binary).
    engine: createJavaScriptRegexEngine(),
  });
  return shared;
}

export interface DotEditor {
  /** The last good drawing; it stays when `failed` is set. */
  svg: Ref<string>;
  /** True while the text cannot be drawn. */
  failed: Ref<boolean>;
  /** What to tell the reader: errors, and warnings once the text or the engine was changed. */
  messages: Ref<string[]>;
  highlighted: Ref<string>;
  /** True once the highlighter has painted a layer. */
  overlaid: Ref<boolean>;
  highlightEl: Ref<HTMLElement | null>;
  syncScroll: (e: Event) => void;
  /** Draws, loads the highlighter, and from then on follows the text. Browser only. */
  start: () => Promise<void>;
}

export function useDotEditor(source: Ref<string>, engine: Ref<string>): DotEditor {
  const svg = ref('');
  const failed = ref(false);
  const messages = ref<string[]>([]);
  const highlighted = ref('');
  const overlaid = ref(false);
  const highlightEl = ref<HTMLElement | null>(null);
  let highlighter: HighlighterCore | undefined;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let started = false;
  const original = { source: source.value, engine: engine.value };

  function paintHighlight(): void {
    if (!highlighter) return;
    // Trailing newline keeps the highlight layer's height in step with the
    // textarea while the last line is being typed.
    highlighted.value = highlighter.codeToHtml(`${source.value}\n`, {
      lang: 'dot',
      themes: { light: 'github-light', dark: 'github-dark' },
      defaultColor: false,
    });
    overlaid.value = true;
  }

  function syncScroll(e: Event): void {
    const ta = e.target as HTMLTextAreaElement;
    if (highlightEl.value) {
      highlightEl.value.scrollTop = ta.scrollTop;
      highlightEl.value.scrollLeft = ta.scrollLeft;
    }
  }

  function renderNow(): void {
    const drawn = drawWithMessages({ renderSvg, agseterrf }, source.value, engine.value);
    const changed = source.value !== original.source || engine.value !== original.engine;
    failed.value = drawn.svg === null;
    // A page's own samples may warn on purpose; that is not the reader's mistake.
    messages.value = failed.value || changed ? drawn.messages : [];
    if (drawn.svg !== null) svg.value = drawn.svg;
  }

  function scheduleRender(): void {
    if (!started) return;
    clearTimeout(timer);
    timer = setTimeout(renderNow, RENDER_DELAY_MS);
  }

  async function start(): Promise<void> {
    if (started) return;
    started = true;
    renderNow();
    try {
      highlighter = await sharedHighlighter();
      paintHighlight();
    } catch {
      // Highlighter unavailable — the plain (visible) textarea keeps working.
    }
  }

  watch(source, () => { paintHighlight(); scheduleRender(); });
  watch(engine, scheduleRender);
  onBeforeUnmount(() => clearTimeout(timer));

  return { svg, failed, messages, highlighted, overlaid, highlightEl, syncScroll, start };
}
