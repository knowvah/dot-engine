// SPDX-License-Identifier: EPL-2.0
/**
 * User-visible strings of the site's interactive components (Playground,
 * DotSample, GoldenGallery, the stale-translation banner), with English defaults.
 *
 * This module is client-safe — no Node built-ins — because the theme
 * components import it. Each locale supplies its own `ComponentStrings` in
 * `.vitepress/locales/<prefix>.ts`; `config.ts` exposes them to the client as
 * `themeConfig.componentsByLang`, and components resolve the active one with
 * `pickStrings(useData().lang.value, useData().theme.value.componentsByLang)`.
 * The registry itself (`i18n.ts`) reads the filesystem and stays build-side.
 *
 * A translated page that names a control ("Export SVG") must use the same
 * string its component shows — the translation lint enforces it.
 */

export interface ComponentStrings {
  /** Playground engine `<select>` label (rendered with a trailing colon). */
  engineLabel: string;
  /** Playground button that opens the graph in the large viewer, and that dialog's title. */
  explore: string;
  exportSvg: string;
  exportPng: string;
  /** Playground and live-sample editor aria-label; GoldenGallery source `<summary>`. */
  dotSource: string;
  /** Playground and live-sample output pane aria-label. */
  renderedSvg: string;
  /** GoldenGallery fallback when a render error has no friendly message; heading of the error box under an editor. */
  renderFailed: string;
  /** Heading of the box under an editor when the text is drawn, but with warnings. */
  drawnWithWarnings: string;
  /** In the error box: the drawing beside the text is an older one. */
  oldDrawing: string;
  /** GoldenGallery thumbnail tooltip. */
  clickToEnlarge: string;
  /** GoldenGallery placeholder while a golden renders; also the large viewer's while it loads. */
  rendering: string;
  /** Close-button aria-label of the large viewer. */
  close: string;
  /** Live-sample button that brings the original text back. */
  reset: string;
  /** Stale-translation banner body. */
  staleNotice: string;
  /** Stale-translation banner link to the English page. */
  staleLink: string;
}

export const EN_COMPONENTS: ComponentStrings = {
  engineLabel: 'Engine',
  explore: 'Explore',
  exportSvg: 'Export SVG',
  exportPng: 'Export PNG',
  dotSource: 'DOT source',
  renderedSvg: 'Rendered SVG',
  renderFailed: 'Render failed',
  drawnWithWarnings: 'Drawn, with warnings',
  oldDrawing: 'The drawing is the last one that worked.',
  clickToEnlarge: 'Click to enlarge',
  rendering: 'rendering…',
  close: 'Close',
  reset: 'Reset',
  staleNotice:
    'The English version of this page has changed since it was translated.',
  staleLink: 'Read the current English page',
};

/**
 * The strings for `lang` from a `lang → strings` table, or English when the
 * table is absent or has no entry for it (the root locale never has one).
 */
export function pickStrings(
  lang: string,
  byLang: Readonly<Record<string, ComponentStrings>> | undefined,
): ComponentStrings {
  return byLang?.[lang] ?? EN_COMPONENTS;
}
