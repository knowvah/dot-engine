// SPDX-License-Identifier: EPL-2.0
/**
 * The texts of VitePress itself in each language of the site, as its configuration takes them.
 * `config.ts` gives them their VitePress types: the type check of this repository leaves those out.
 */
import type { ThemeWords } from './words.js';
import { cs } from './cs.js';
import { da } from './da.js';
import { de } from './de.js';
import { es } from './es.js';
import { et } from './et.js';
import { fi } from './fi.js';
import { fr } from './fr.js';
import { hu } from './hu.js';
import { is } from './is.js';
import { it } from './it.js';
import { ja } from './ja.js';
import { ko } from './ko.js';
import { nl } from './nl.js';
import { no } from './no.js';
import { pl } from './pl.js';
import { ptBr } from './pt-br.js';
import { ro } from './ro.js';
import { ru } from './ru.js';
import { sk } from './sk.js';
import { sv } from './sv.js';
import { tr } from './tr.js';
import { zhCn } from './zh-cn.js';
import { zhTw } from './zh-tw.js';

export const THEME_WORDS: Readonly<Record<string, ThemeWords>> = {
  cs, da, de, es, et, fi, fr, hu, is, it, ja, ko, nl, no, pl, 'pt-br': ptBr, ro, ru, sk, sv, tr,
  'zh-cn': zhCn, 'zh-tw': zhTw,
};

/** The part of `themeConfig` that holds texts. */
export function themeTexts(words: ThemeWords) {
  return {
    docFooter: { prev: words.previousPage, next: words.nextPage },
    outline: { label: words.onThisPage },
    darkModeSwitchLabel: words.appearance,
    lightModeSwitchTitle: words.toLight,
    darkModeSwitchTitle: words.toDark,
    sidebarMenuLabel: words.menu,
    returnToTopLabel: words.toTop,
    langMenuLabel: words.changeLanguage,
    skipToContentLabel: words.skipToContent,
    notFound: {
      title: words.notFoundTitle,
      quote: words.notFoundText,
      linkText: words.home,
      linkLabel: words.home,
    },
  };
}

/** The texts of the search, which VitePress takes for all languages in one place. */
export function searchTexts() {
  return Object.fromEntries(
    Object.entries(THEME_WORDS).map(([prefix, words]) => [prefix, {
      translations: {
        button: { buttonText: words.search, buttonAriaLabel: words.search },
        modal: {
          displayDetails: words.showDetails,
          resetButtonTitle: words.resetSearch,
          backButtonTitle: words.closeSearch,
          noResultsText: words.noResults,
          footer: {
            selectText: words.toSelect,
            selectKeyAriaLabel: words.enterKey,
            navigateText: words.toNavigate,
            navigateUpKeyAriaLabel: words.upKey,
            navigateDownKeyAriaLabel: words.downKey,
            closeText: words.toClose,
            closeKeyAriaLabel: words.escapeKey,
          },
        },
      },
    }]),
  );
}
