// SPDX-License-Identifier: EPL-2.0

/**
 * One `name=value` of a `[...]` list in agwrite's output, and the order and
 * text C gives it. Both strings stay raw until {@link entryText}, as C compares
 * and sorts the symbol's own strings and canonicalizes them only when it writes.
 *
 * @see lib/cgraph/write.c:write_dict, write_nondefault_attrs
 */

import { agstrcanon } from '../agstrcanon.js';
import { encodeBytes } from '../../common/byte-string.js';
import { HTML_STRING_MARK } from '../../common/html-string.js';

/** An attribute: the text of its name, and its raw value (an html one keeps its marker). */
export interface DictEntry {
  readonly name: string;
  readonly value: string;
}

/** Any UTF-16 surrogate: the only units whose order differs from UTF-8 bytes. */
const SURROGATE = /[\uD800-\uDFFF]/;

/**
 * C's `strcmp` on two strings: the order of their UTF-8 bytes. UTF-16 code
 * units sort the same way unless one is a surrogate, so only those encode.
 */
export function strcmp(a: string, b: string): number {
  if (!SURROGATE.test(a) && !SURROGATE.test(b)) return a < b ? -1 : a > b ? 1 : 0;
  const ba = encodeBytes(a);
  const bb = encodeBytes(b);
  const n = Math.min(ba.length, bb.length);
  for (let i = 0; i < n; i++) if (ba[i] !== bb[i]) return ba[i]! - bb[i]!;
  return ba.length - bb.length;
}

/**
 * The entries in the order a dictionary walk gives them: an attribute
 * dictionary is a `Dttree` keyed on `Agsym_t.name` with no compare function,
 * so libcdt compares the names with `strcmp`.
 * @see lib/cgraph/attr.c:AgDataDictDisc
 */
export function sortEntries(entries: readonly DictEntry[]): DictEntry[] {
  return [...entries].sort((a, b) => strcmp(a.name, b.name));
}

/**
 * `name=value`, both through `write_canonstr`; `htmlName` is the html flag of
 * the symbol's name string. @see lib/cgraph/write.c:write_canonstr
 */
export function entryText(e: DictEntry, htmlName = false): string {
  return agstrcanon(htmlName ? HTML_STRING_MARK + e.name : e.name) + '=' + agstrcanon(e.value);
}
