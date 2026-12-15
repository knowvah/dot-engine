# T4: a mark input cannot contain (#385)

## Context

The ruling on #385 (maintainer, 2026-12-13): use a mark no input can hold,
together with #206; `getAttr` keeps its present result; `setAttr(k, getAttr(k))`
on an html value gives plain text; reject an escape for 0x01 and a flag beside
the string. [AD-2](../decisions.md#ad-2-the-mark) picks U+DFFF,
[AD-8](../decisions.md#ad-8-the-builder) the builder boundary. After T2 and T3
every reader is mark-agnostic, so this task changes where the mark is made.

## Task

1. `src/common/html-string.ts`: `HTML_STRING_MARK = '\uDFFF'`; add
   `markHtml(text)` (`@see lib/cgraph/refstr.c:agstrdup_html`); rewrite the module
   comment so it is true (the mark is out of reach of every input: why, per
   AD-2); `@see` tags for `aghtmlstr`, `agstrdup_html`, `agstrbind_html`.
2. `dot.pegjs` `HtmlString` builds with `markHtml` (import it beside `textOf`),
   not a literal. Regenerate.
3. Every other maker of the mark uses `markHtml` or `HTML_STRING_MARK`
   (`api/builder.ts` 3 sites, `render/dot/dict-entry.ts`, `render/dot/graph-dict.ts`):
   grep for `\u0001` and `\x01` in `src/` must find none outside tests that
   feed the byte as input.
4. Builder: `getAttr` returns `'\u0001' + content` for a stored html value on
   `GvNode`, `GvEdge`, `GvGraph` (one helper); `setHtmlAttr` stores `markHtml`.
   Document the accepted consequence in the builder doc comments and
   `docs-site/guide/build-a-graph.md` (English page only; the locale pages are
   #406's).
5. ADR-0005: under Decision, one paragraph: U+DFFF is reserved as the html mark,
   never an input or an escape; where it is checked (`toWellFormed`, the escape
   range). Keep the ADR's status.
6. Tests: replace literal U+0001 marks in tests with `HTML_STRING_MARK` (keep
   literal 0x01 where it is input); extend T3's fitness test to every `h*`
   probe; add tests for #385's two rows and its "Done when" list (quoted ports,
   edge keys, subgraph names, attribute names starting with 0x01) in dot, xdot,
   json, svg and plain, stdout and stderr, against native (captured outputs in
   `harness/native/`).

## Write-set

`src/common/html-string.ts`, `src/parser/dot.pegjs` (+ regenerated `dot.js`,
`dot.d.ts`), `src/api/builder.ts`, `src/render/dot/{dict-entry,graph-dict}.ts`,
`docs/adr/0005-byte-faithful-input.md`, `docs-site/guide/build-a-graph.md`,
tests under `src/` that name the mark, new `src/common/html-mark.test.ts`.

## Read-set

`src/common/html-string.ts`, `src/api/builder.ts:130-210,355-370`,
`src/api/errors.test.ts:150-162`, `src/common/byte-string.ts:20-60,200-230`,
`src/util/xml.ts:140-150`, ADR-0005 Decision 1-2, #385's body.

## Interface contracts

Input from T3: the fitness test. Output: none (T5 checks).

## Acceptance (Given/When/Then)

- Given h01 and h02 (#385's rows), when rendered `dot`, `xdot`, `json`, `svg`,
  `plain`, then stdout and stderr equal native: `comment="\x01x> ; evil=<y"`
  quoted, the node `"\x01n"` quoted with its label text, the warning `no value
  for width of ASCII character 1`.
- Given `n.setHtmlAttr('label', '<b>x</b>')`, when `getAttr('label')`, then
  `'\u0001<b>x</b>'`; given `setAttr('label', that)`, when rendered, then the
  label is the plain text `\x01<b>x</b>`.
- Given the string `"\uDFFF<b>x</b>"` passed to `parse` or `setAttr`, when
  rendered, then it is plain text (`U+FFFD<b>x</b>`), never html.
- Given the fitness test over every `h*` probe, then no output and no message
  holds U+DFFF, and every 0x01 from the input is where native keeps it.

## Quality bar

Gates 1 to 4. `grep -rn '\\u0001' src --include=*.ts` outside tests: no hits.

Observability: N/A — no new observable operations.
Rollback: reversible (revert; nothing stored outside the process holds the mark).
