<!-- SPDX-License-Identifier: EPL-2.0 -->

# Decisions: issue #415

**The maintainer's ruling (2026-12-18, comment on #415): "Option A."** The issue
defines it: the string is re-encoded as UTF-8 and the message holds the first
byte as its ADR-0005 escape, so it prints as that byte when written as bytes and
as U+FFFD when read as text. It is binding and is not re-decided here.

## Auto-confirmed (unattended)

Planned by `/plan-mission --unattended next` on 2026-12-22, base `26f84a84`.
Each decision took the planner's recommendation; the rejected options are kept
for audit.

| AD | Decision |
|---|---|
| AD-1 | n04's lone high surrogate needs no separate answer |
| AD-2 | One path: remove `fromBytes` and the `'bytes'` origin |
| AD-3 | A U+FFFD in the string prints its own lead byte, `EF` |
| AD-4 | ADR-0005 gets decision 8 and dated pointers |
| AD-5 | User docs are prose edits, English only |

## AD-1: n04

The issue also asked whether n04's lone surrogate (`'2\uD83D'`) is a defect
under either option. The ruling does not say. Under option A the question has
no object: the message holds U+DCF0, the escape of the byte `F0`, which is what
A prescribes. #404's review had already replaced `\uD83D` by the whole pair.
No new ruling is needed.

## AD-2: where the cut happens

- **A. Always pass `fromBytes: true`.** Rejected: a flag with one value.
- **B. Remove the distinction (chosen).** `NumberAmbiguity.text` is `yytext`
  when `scanNumberAmbiguities` returns it, as in C. `wholeTrailing` and
  `byteText` become one function; `AmbiguityInput`, `LexedText.fromBytes` and
  `parseToAst`'s third parameter go; `InputOrigin` keeps only what the builder
  still asks (`rendered` or not). A grep of `src/` and `test/` found no other
  reader of these names.

Text the port wrote itself (`parseRendered`) takes the same path. Its writer
quotes such names, so no warning is expected there.

## AD-3: a replacement character

`parse(string)` turns an unpaired surrogate into U+FFFD, and a caller's lossy
decode does the same to an invalid byte (n02). The message then holds U+DCEF,
the lead byte of `EF BF BD`. That equals native on the string's UTF-8 bytes
(s02). Native on the original file prints `C0`; the string no longer holds that
byte. Keeping U+FFFD whole was rejected: it would be a branch C does not have.

## AD-4: ADR-0005

Decision 2 says only byte input creates escapes, and "Messages" under Residual
cases says the port prints the whole character. Both are wrong for this message
once T1 lands.

- **A. A new ADR.** Rejected: it is one message under the same model.
- **B. Amend ADR-0005 (chosen),** as #385 did with decision 7: add decision 8,
  a dated pointer in decision 2 and in Consequences, and correct the residual
  sentence. Leave the Status paragraph: accepting the ADR is the maintainer's.

## AD-5: user docs

`README.md` ("Byte input") and `docs-site/guide/api.md` tell a caller that
strings with escapes come from byte input. Correct them in prose. Do not touch
code fences: `test/docs/translation-lint.test.ts` compares them with the locale
pages. The locale pages of `api.md` then count as stale until someone
retranslates them, as after #407; this mission does not edit them.

## Blast radius

- **Data model:** none. The graph a string parses to is unchanged and holds no
  escape.
- **API contracts:** no signature changes. The text of one warning changes for
  string input when a non-ASCII character follows a number. A caller that
  passes the message to `encodeURIComponent` or compares it as text sees an
  unpaired surrogate. The maintainer ruled for this; it is a `fix`.
- **Service dependencies:** none.
- **Files:** `src/parser/{number-scan,lex-diagnostics,index}.ts`,
  `src/parser/{number-token,bom}.test.ts`, `docs/adr/0005-byte-faithful-input.md`,
  `README.md`, `docs-site/guide/api.md`, journals and notes.
- **Documentation vs code:** ADR-0005's "Messages" bullet says the port prints
  the whole character without naming the input; since #404 that is true of
  strings only. T2 fixes it.

## Readiness

- **Observability:** N/A, a library with no runtime telemetry.
- **Rollback:** reversible: revert the squashed commit. No data to migrate.
- **Scalability:** no change; one `encodeBytes` of one character per warning.
- **On-call:** N/A.
- **Backwards compatibility:** see API contracts above.
