# Verdicts: scan.l and refstr.c

Every inventory row of the two files (`plans/function-inventory/functions.tsv` in
the main checkout, read-only), and scan.l's rules, which flex inlines into
`aaglex` and the inventory does not list. Verdict: **ported** (with its `@see`
site), **ported as** (another name; `@see` added), or **not needed** (reason).

| C | line | gap | diag | inventory status | Verdict | Port `@see` / reason |
|---|---|---|---|---|---|---|
| lib/cgraph/refstr.c:refstr_eq | 48 | 1 | 0 | absent | not needed | JS strings compare by value and are garbage-collected; the leading mark is `refstr_eq`'s `is_html` term. `@see` in `src/common/html-string.ts` |
| lib/cgraph/refstr.c:hash | 70 | 0 | 0 | declared | not needed | JS strings compare by value and are garbage-collected; the leading mark is `refstr_eq`'s `is_html` term. `@see` in `src/common/html-string.ts` |
| lib/cgraph/refstr.c:strdict_new | 146 | 1 | 0 | absent | not needed | JS strings compare by value and are garbage-collected; the leading mark is `refstr_eq`'s `is_html` term. `@see` in `src/common/html-string.ts` |
| lib/cgraph/refstr.c:strdict_hash | 153 | 1 | 0 | absent | not needed | JS strings compare by value and are garbage-collected; the leading mark is `refstr_eq`'s `is_html` term. `@see` in `src/common/html-string.ts` |
| lib/cgraph/refstr.c:strdict_add | 163 | 1 | 0 | absent | not needed | JS strings compare by value and are garbage-collected; the leading mark is `refstr_eq`'s `is_html` term. `@see` in `src/common/html-string.ts` |
| lib/cgraph/refstr.c:strdict_find | 227 | 1 | 0 | absent | not needed | JS strings compare by value and are garbage-collected; the leading mark is `refstr_eq`'s `is_html` term. `@see` in `src/common/html-string.ts` |
| lib/cgraph/refstr.c:strdict_remove | 259 | 1 | 0 | absent | not needed | JS strings compare by value and are garbage-collected; the leading mark is `refstr_eq`'s `is_html` term. `@see` in `src/common/html-string.ts` |
| lib/cgraph/refstr.c:strdict_free | 293 | 0 | 0 | absent | not needed | JS strings compare by value and are garbage-collected; the leading mark is `refstr_eq`'s `is_html` term. `@see` in `src/common/html-string.ts` (memory) |
| lib/cgraph/refstr.c:refdict | 313 | 1 | 0 | absent | not needed | JS strings compare by value and are garbage-collected; the leading mark is `refstr_eq`'s `is_html` term. `@see` in `src/common/html-string.ts` |
| lib/cgraph/refstr.c:agstrclose | 326 | 0 | 0 | absent | not needed | memory: closes the dictionary. `@see` in `html-string.ts` |
| lib/cgraph/refstr.c:refstrbind | 332 | 1 | 0 | absent | not needed | JS strings compare by value and are garbage-collected; the leading mark is `refstr_eq`'s `is_html` term. `@see` in `src/common/html-string.ts` |
| lib/cgraph/refstr.c:agstrbind | 341 | 1 | 0 | absent | ported as | `AttrMap.getRaw` (`src/model/attr-map.ts`): a copy of a stored string keeps its mark, as binding an html refstr finds the html one; `@see` added |
| lib/cgraph/refstr.c:agstrbind_html | 356 | 1 | 0 | absent | ported as | `isHtmlValue`/the leading mark (`src/common/html-string.ts`, `@see`) |
| lib/cgraph/refstr.c:agstrbind_text | 360 | 1 | 0 | absent | not needed | JS strings compare by value and are garbage-collected; the leading mark is `refstr_eq`'s `is_html` term. `@see` in `src/common/html-string.ts` |
| lib/cgraph/refstr.c:agstrdup_internal | 365 | 1 | 0 | absent | not needed | JS strings compare by value and are garbage-collected; the leading mark is `refstr_eq`'s `is_html` term. `@see` in `src/common/html-string.ts` |
| lib/cgraph/refstr.c:agstrdup_text | 393 | 1 | 0 | absent | not needed | JS strings compare by value and are garbage-collected; the leading mark is `refstr_eq`'s `is_html` term. `@see` in `src/common/html-string.ts` |
| lib/cgraph/refstr.c:agstrdup_html | 397 | 1 | 0 | mentioned | ported | `markHtml` (`src/common/html-string.ts`), used by `dot.pegjs:HtmlString`, `dict-entry.ts`, builder `setHtmlAttr` |
| lib/cgraph/refstr.c:agstrdup | 401 | 0 | 0 | tagged | ported as | `AttrMap.getRaw` copies (`src/model/attr-map.ts`, `@see` added) |
| lib/cgraph/refstr.c:agstrfree | 417 | 0 | 0 | absent | not needed | memory: reference counts. `@see` in `html-string.ts` |
| lib/cgraph/refstr.c:aghtmlstr | 440 | 0 | 0 | tagged | ported | `isHtmlValue` (`src/common/html-string.ts`); its callers read `AttrMap.getRaw`, `nodeAttrRaw`, `graphAttrInheritedRaw` (T2) and the writers ask it of raw names (T3) |
| lib/cgraph/scan.l:aagerror | 151 | 0 | 1 | tagged | ported | `src/parser/scan-token.ts:syntaxErrorMessage`/`scanAtError`, now with the `InputFile: ` prefix (T1) |
| lib/cgraph/scan.l:aglexeof | 191 | 0 | 0 | mentioned | ported | `dot.pegjs:GraphEof` (nothing after the graph's brace is lexed) |
| lib/cgraph/scan.l:aglexbad | 196 | 0 | 0 | absent | not needed | YY_FLUSH_BUFFER after a failed graph, so the next `agread` starts clean; `parse` reads one graph and throws on the first error, so there is no next read |
| lib/cgraph/scan.l:aagwrap | 205 | 0 | 0 | absent | not needed | returns 1 (one input, no next file); the port lexes one string |
| lib/cgraph/scan.l:beginstr | 211 | 0 | 0 | absent | ported as | `dot.pegjs:QuotedString`/`HtmlString` (the assert has no port: Peggy builds each string whole); `@see` added |
| lib/cgraph/scan.l:addstr | 221 | 0 | 0 | absent | ported as | `dot.pegjs:QChar`/`HtmlChar`, and `scan-token.ts:qstringBuffer` for aagerror's `Sbuf`; `@see` added |
| lib/cgraph/scan.l:endstr | 226 | 0 | 0 | absent | ported as | `dot.pegjs:QuotedString` (the value; interning is not needed, see refstr.c); `@see` added |
| lib/cgraph/scan.l:endstr_html | 231 | 0 | 0 | tagged | ported | `dot.pegjs:HtmlString` with `markHtml` |
| lib/cgraph/scan.l:storeFileName | 236 | 0 | 0 | absent | ported | `src/parser/line-directive.ts:ppDirective` (the `file` it returns) and `LineModel` (T1) |
| lib/cgraph/scan.l:ppDirective | 247 | 0 | 0 | tagged | ported | `src/parser/line-directive.ts:ppDirective`, every branch tested in `line-directive.test.ts` (T1) |
| lib/cgraph/scan.l:twoDots | 277 | 0 | 0 | declared | ported | `src/parser/scan-chars.ts:twoDots` |
| lib/cgraph/scan.l:chkNum | 288 | 0 | 1 | tagged | ported | `src/parser/scan-chars.ts:badlyDelimited` (the test), `number-scan.ts:scanNumberAmbiguities`/`numberAmbiguityMessage` (the warning: line and file from `LineModel`, the byte for byte input, T1) |
| lib/cgraph/scan.l:read_input | 308 | 0 | 0 | absent | not needed | the io discipline's `afread`; `parse` takes the whole text as its argument (agmemread). NUL handling there is `io.c` (follow-up) |

## scan.l rules (`aaglex`, lines 115-148)

| Rule | line | Verdict | Port site |
|---|---|---|---|
| `{GRAPH_EOF_TOKEN}` `@` returns EOF | 115 | ported | `dot.pegjs:GraphEof` via aglexeof (the unput `@`); a literal `@` is a syntax error, as `scan-token.ts` lexes it as `.` (e01 equal) |
| `\n` counts lines (INITIAL, comment) | 116 | ported | `line-directive.ts:countNewlines`/`LineModel`, `scan-token.ts:scanAtError` |
| `/* ... */` comment states | 117-120 | ported | `dot.pegjs:BlockComment`, `scan-token.ts:lexComment` (e02 equal) |
| `//` comment | 121 | ported | `dot.pegjs:LineComment`, `scan-token.ts:lexTrivia` |
| `^#` ppDirective, `#` comment | 122-123 | ported | `dot.pegjs:ShellComment`, `scan-token.ts:lexHash` + `line-directive.ts:ppDirective` (l01..l18 equal) |
| `[ \t\r]` whitespace | 124 | ported | `dot.pegjs:_`, `scan-token.ts:lexTrivia`, `lex-diagnostics.ts:isSkipped` |
| BOM `EF BB BF` ignored (#341) | 125 | ported | `scan-chars.ts:isIgnoredBom`, shared by `dot.pegjs:IgnoredBom`, `number-scan.ts:lexToken`, `scan-token.ts:lexTrivia` (b01..b10 equal) |
| keywords (case-insensitive by flex flag), `graphType` | 126-131 | ported | `dot.pegjs` `*Kw` rules (comment fixed in T1); graphType: `index.ts:validateEdgeOperators` |
| `->` / `--` against `graphType`, else `'-'` | 132-133 | ported | `index.ts:validateEdgeOperators` + `checkEdgeOperators` (e05, e06 equal) |
| NAME, `agstrdup` | 134 | ported | `dot.pegjs:Name`, `scan-chars.ts:isLetter`/`isDigit` |
| NUMBER, chkNum, yyless (#342) | 135 | ported | `dot.pegjs:NumericLiteral`, `scan-chars.ts:matchNumber`/`badlyDelimited`, `number-scan.ts` (byte input: first byte, T1; string input: #342 needs a ruling) |
| qstring rules, `endstr` | 136-142 | ported | `dot.pegjs:QuotedString`/`QChar`, `scan-token.ts:lexQuoted`/`qstringBuffer` (e03, e11 equal) |
| hstring rules, nesting, `endstr_html` | 143-147 | ported | `dot.pegjs:HtmlString`/`HtmlChar`, `scan-token.ts:lexHtml` (e04, e12 equal) |
| `.` returns the byte | 148 | ported | `scan-token.ts:lexAtom` (single character token); the grammar rejects it (e08 equal) |
