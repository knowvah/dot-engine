// SPDX-License-Identifier: EPL-2.0
/** The defaults and minimums of the facts tables in each language of the site. */
import type { DefaultWords } from './words.js';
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

const DEFAULT_WORDS: Readonly<Record<string, DefaultWords>> = {
  cs, da, de, es, et, fi, fr, hu, is, it, ja, ko, nl, no, pl, 'pt-br': ptBr, ro, ru, sk, sv, tr,
  'zh-cn': zhCn, 'zh-tw': zhTw,
};

/** A default or minimum as a page shows it. `prefix` is the folder of the language, '' for English. */
export function translateDefault(value: string | null, prefix: string): string | null {
  const words: Readonly<Record<string, string>> = DEFAULT_WORDS[prefix] ?? {};
  return value !== null && Object.hasOwn(words, value) ? words[value]! : value;
}
