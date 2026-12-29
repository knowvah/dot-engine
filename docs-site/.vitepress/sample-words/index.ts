// SPDX-License-Identifier: EPL-2.0
/** The words of the live samples in each language of the site. */
import { translateSample } from '../sample-texts.js';
import type { SampleWords } from './words.js';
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

export const SAMPLE_WORDS: Readonly<Record<string, SampleWords>> = {
  cs, da, de, es, et, fi, fr, hu, is, it, ja, ko, nl, no, pl, 'pt-br': ptBr, ro, ru, sk, sv, tr,
  'zh-cn': zhCn, 'zh-tw': zhTw,
};

/** The folders with samples in the words of the lists. The other pages are reports. */
const SECTIONS: readonly string[] = ['docs', 'guide'];

/** The sample as a page shows it. The first folder of a translated page is its language. */
export function translateForPage(source: string, page: string): string {
  const [locale, section] = page.split('/') as [string, string?];
  return SECTIONS.includes(section ?? '') && Object.hasOwn(SAMPLE_WORDS, locale) ? translateSample(source, SAMPLE_WORDS[locale]!) : source;
}
