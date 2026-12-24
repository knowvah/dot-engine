<!-- SPDX-License-Identifier: EPL-2.0 -->

# T1: one yytext path for every input

## Context

`scanAtom` (`src/parser/scan-chars.ts:113`) matches a NUMBER and returns its
text with one trailing UTF-16 unit. `number-scan.ts` then makes the character
whole (`wholeTrailing`) and, for byte input only, cuts it to its first byte
(`byteText`). The ruling removes the condition
([AD-2](../decisions.md#ad-2-where-the-cut-happens)).

## Tests

Write these first and see them fail.

- `src/parser/number-token.test.ts:128-137` pins the old text ("string input
  keeps the whole character", two rows). Replace it: the same inputs as
  strings, expecting the escape. Cover each row of the README's table that has
  a non-ASCII character, s03 (a parse that succeeds, three warnings) and s04
  (`#line` file name kept whole) included, and an unpaired surrogate in the
  string (it becomes U+FFFD first, so `EF`).
- For the n and s rows, assert that `parse(text)` and
  `parse(encodeBytes(text))` give the same messages: C has one path.
- `src/parser/bom.test.ts:63` ("is skipped after a number") expects
  `'2${BOM}'`: it becomes `'2\udcef'`.

Expected values are native's bytes (carried 16.1.3), in the README's table.

## Change

- `src/parser/number-scan.ts`: one function in place of `wholeTrailing` and
  `byteText`, used where `out.push` builds the ambiguity, so
  `NumberAmbiguity.text` is `yytext`. The prototype:

  ```ts
  function yytextOf(text: string, s: string, offset: number): string {
    const last = offset + text.length - 1;
    const c = s.charCodeAt(last);
    if (c <= ASCII_DEL || isEscapeCode(c)) return text;
    const lead = encodeBytes(String.fromCodePoint(s.codePointAt(last)!))[0]!;
    return text.slice(0, -1) + String.fromCharCode(ESCAPE_BASE + lead);
  }
  ```

  Keep the `@see lib/cgraph/scan.l:135 ({NUMBER}), chkNum` tag. Remove
  `UTF16_MAX_UNIT`, `AmbiguityInput`, the second parameter of
  `numberAmbiguityMessage`, and the comments that say #415 waits.
- `src/parser/lex-diagnostics.ts`: remove `LexedText.fromBytes` and the
  argument at line 60.
- `src/parser/index.ts`: remove `'bytes'` from `InputOrigin` and from `parse`,
  `fromBytes` from `parseToAst` and `parseDecoded`, and rewrite the comment on
  `InputOrigin`. In `parse`'s doc comment, say that a message about a badly
  delimited number names its last byte, for string input too. The file is near
  the 500-line limit; keep it from growing.

## Write-set

`src/parser/number-scan.ts`, `src/parser/lex-diagnostics.ts`,
`src/parser/index.ts`, `src/parser/number-token.test.ts`,
`src/parser/bom.test.ts`.

## Read-set

`lib/cgraph/scan.l:106-110,135,288-305` in
`~/git/sseely/graphviz-carried-1613`; `src/common/byte-string.ts`;
`src/parser/scan-chars.ts:58-124`.

## Acceptance criteria

- Given `digraph G { a [width=2é] }` as a string, when it is parsed, then the
  warning names `'2\udcc3'` and `encodeBytes` of it equals native's bytes.
- Given `graph { 1é -- 2😀 ; -.5ñ }` as a string, then the nodes are `1`, `é`,
  `2`, `😀`, `-.5`, `ñ`, and the three warnings end in U+DCC3, U+DCF0, U+DCC3.
- Given any n or s probe's text, then string and byte input give equal messages.
- Given an ASCII case (`1e5`, `1.2.3`), then its warning is unchanged.
- Given `git grep -nE "fromBytes|AmbiguityInput" -- src/parser`, then only the
  local variables of that name in `index.test.ts` are left.

**Quality bar:** gates 1 and 2.
**Observability:** N/A — no new observable operations.
**Rollback:** Reversible.

Commit: `fix(parser): print yytext's last byte for string input`
