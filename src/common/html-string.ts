// SPDX-License-Identifier: EPL-2.0

/**
 * HTML-string marking. cgraph tags a string made from `<...>` with a flag on
 * its refstr (`agstrdup_html`, read by `aghtmlstr`); the port keeps the flag in
 * the string, as a leading `HTML_STRING_MARK`.
 *
 * The mark is U+DFFF, a lone low surrogate, which no input can hold (ADR-0005,
 * #385): `parse(string)` and the builder replace every unpaired surrogate with
 * U+FFFD (`toWellFormed`), and `parse(Uint8Array)` makes only the escapes
 * U+DC80..U+DCFF, one per invalid byte. A low surrogate pairs only with a high
 * one before it, and the mark is always a string's first unit, so it never
 * joins an escape or a character into a pair. A quoted string is therefore
 * never read as html, whatever its first character.
 *
 * Only the sites where C asks `aghtmlstr` read the mark (`AttrMap.getRaw`, the
 * writers); every other reader takes the text (`AttrMap.get`, `agNameOf`), so
 * no output holds it. If one did, `encodeBytes` would write it as `EF BF BD`
 * and the svg writer's `gvXmlEscape` would throw.
 *
 * refstr.c's dictionary is not ported: a JavaScript string is compared by
 * value and freed by the collector, and the leading mark is `refstr_eq`'s
 * `is_html` term, so interning, reference counts and the hash table have no
 * work to do here.
 *
 * @see lib/cgraph/refstr.c:aghtmlstr, agstrdup_html, agstrbind_html
 * @see lib/cgraph/refstr.c:refstr_eq, hash, strdict_new, strdict_hash, strdict_add,
 *   strdict_find, strdict_remove, strdict_free, refdict, agstrclose, refstrbind,
 *   agstrbind_text, agstrdup_internal, agstrdup_text, agstrfree (not needed)
 */

/** Marker prefix identifying a string read from an HTML `<...>` literal. */
export const HTML_STRING_MARK = '\uDFFF';

/**
 * The prefix the builder's `getAttr` reports an html value with (the
 * maintainer's ruling on #385 keeps it): U+0001, which the port no longer
 * stores as the mark. A string that holds it is plain text everywhere else.
 */
export const GETATTR_HTML_PREFIX = '\u0001';

/**
 * The string for html text `text`, as `agstrdup_html` makes it: a refstr with
 * its html flag set.
 * @see lib/cgraph/refstr.c:agstrdup_html
 */
export function markHtml(text: string): string {
  return HTML_STRING_MARK + text;
}

/**
 * True when the string came from an HTML `<...>` literal.
 * @see lib/cgraph/refstr.c:aghtmlstr
 */
export function isHtmlValue(s: string): boolean {
  return s.startsWith(HTML_STRING_MARK);
}

/** Strip the HTML marker, returning the markup content. */
export function htmlValueContent(s: string): string {
  return s.slice(HTML_STRING_MARK.length);
}

/**
 * The C string behind a value or a name: its text without the html marker.
 * refstr.c's dictionary compares the text and the flag (`refstr_eq`); a
 * JavaScript string compares by value, and the leading mark is that flag.
 * @see lib/cgraph/refstr.c:refstr_eq, agstrbind_html
 */
export function textOf(s: string): string {
  return isHtmlValue(s) ? htmlValueContent(s) : s;
}
