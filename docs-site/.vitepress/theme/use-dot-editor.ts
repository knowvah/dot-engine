// SPDX-License-Identifier: EPL-2.0
/**
 * What the playground and the small samples share: DOT text that redraws as
 * the reader types, with highlighting painted behind a transparent textarea.
 */
import { onBeforeUnmount, ref, watch, type Ref } from 'vue';
// Aliased in .vitepress/config.ts to the real engine source (src/index.ts),
// so the docs always run the library exactly as shipped.
import { renderSvg } from '@knowvah/dot-engine';
// Client-side DOT syntax highlighting, reusing the SAME grammar the docs code
// blocks use (single source of truth). Shiki runs in the browser here over a
// transparent-textarea overlay with its pure-JS regex engine (no WASM); the
// plain textarea still works if it fails to load (progressive enhancement).
import { createHighlighterCore, type HighlighterCore } from 'shiki/core';
import { createJavaScriptRegexEngine } from 'shiki/engine/javascript';
import githubLight from '@shikijs/themes/github-light';
import githubDark from '@shikijs/themes/github-dark';
import { dotLang } from '../dot.tmLanguage';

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
  /** The last good drawing; it stays when `error` is set. */
  svg: Ref<string>;
  error: Ref<string>;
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
  const error = ref('');
  const highlighted = ref('');
  const overlaid = ref(false);
  const highlightEl = ref<HTMLElement | null>(null);
  let highlighter: HighlighterCore | undefined;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let started = false;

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
    try {
      svg.value = renderSvg(source.value, engine.value);
      error.value = '';
    } catch (e) {
      error.value = e instanceof Error ? e.message : String(e);
    }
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

  return { svg, error, highlighted, overlaid, highlightEl, syncScroll, start };
}
