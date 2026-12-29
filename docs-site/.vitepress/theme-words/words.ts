// SPDX-License-Identifier: EPL-2.0
/**
 * The texts of VitePress itself. It writes them in English unless the site's
 * configuration has others: `themeTexts` and `searchTexts` (index.ts) put them there,
 * and `themeMarkdown` (markdown.ts) those that are written with the text of a page.
 */
export interface ThemeWords {
  /** Above the links at the foot of a page. */
  previousPage: string;
  nextPage: string;
  /** Above the list of headings. */
  onThisPage: string;
  /** Beside the switch between the light and the dark theme, on a small screen. */
  appearance: string;
  toLight: string;
  toDark: string;
  /** The button for the sidebar, on a small screen. */
  menu: string;
  toTop: string;
  changeLanguage: string;
  /** For the keyboard and screen readers. */
  skipToContent: string;
  search: string;
  showDetails: string;
  resetSearch: string;
  closeSearch: string;
  /** Before what the reader has searched for, in quotes. */
  noResults: string;
  /** What a key does in the search box; stands after the key. */
  toSelect: string;
  toNavigate: string;
  toClose: string;
  /** Names of keys, for screen readers. */
  enterKey: string;
  upKey: string;
  downKey: string;
  escapeKey: string;
  notFoundTitle: string;
  notFoundText: string;
  home: string;
  /** On the button of a code block. */
  copyCode: string;
  /** The titles of `::: tip` and `::: warning`. */
  tip: string;
  warning: string;
  /** Before the text of a heading, in quotes; for screen readers. */
  permalinkTo: string;
}
