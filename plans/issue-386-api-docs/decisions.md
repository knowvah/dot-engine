<!-- SPDX-License-Identifier: EPL-2.0 -->

# Decisions: issue #386

## Auto-confirmed (unattended)

Planned by `/plan-mission --unattended next --branch chore/issue-queue` on
2026-12-15. `next` resolved to #386: no open `queue:planned` issue, and #386 is
the lowest-numbered open `queue:ready` issue. Its one blocker, PR #381, is
merged, and its merge commit is an ancestor of the queue tip, so `readGraph`
is on the branch. Nobody confirmed the decisions below. Each one names the
options it rejected and the evidence, so the maintainer can audit it.

### AD-1: export coverage is derived from the compiler, not from a hand list

- **Decision:** `test/docs/api-exports.test.ts` gets every name exported by
  `src/index.ts`, `src/api/index.ts` and `src/render/index.ts`, values and
  types, from `checker.getExportsOfModule` (TypeScript compiler API). It
  asserts that each name appears as a whole word inside an inline code span
  or a code fence of `docs-site/guide/api.md` or `types.md`. A failure names
  the missing exports and the entry that exports them.
- **Why:** an export added to any entry fails the test with no list to update.
  The issue's suggestion is to "reuse the export lists in `src/entry.test.ts`;
  types need a list too". The compiler-derived set covers both, and a hand
  list of types could go stale without anything noticing. `src/entry.test.ts`
  stays untouched, which keeps the issue's "no file under `src/` changes
  except in comments" literally true. Evidence: the prototype
  ([harness/exports.proto.mts](harness/exports.proto.mts),
  [harness/coverage-rule.proto.mjs](harness/coverage-rule.proto.mjs)) finds
  75 names, and the code-span rule misses exactly the issue's 12.
- **Rejected:**
  - A hand list of types beside the value lists in `src/entry.test.ts`. It
    edits a `src/` file, and it duplicates what the compiler knows.
  - Requiring a heading per export. 27 names are not in a heading today, so
    this rule would add 15 headings beyond the issue's 12, for no reader
    benefit.

### AD-2: signature check: mutual assignability in ambient namespaces

- **Decision:** `test/docs/api-signatures.test.ts` takes every `ts` fence of
  `api.md` that holds only declarations (no `import`, and no `const x =`
  statement). It puts each one into `declare namespace D<line> { … }` in a
  virtual module that imports the root entry. Each documented `function` or
  `const` is checked with `typeof D.x` against `typeof E.x`, and each `type`
  or `interface` with `D.X` against the real export. A pair passes when each
  side is assignable to the other. Each documented class member is checked as
  `D.C['m']` against `E.C['m']`, the same way. Doc classes go into a separate
  namespace (`C<line>`) so that they do not shadow the real types in the
  function signatures beside them. Types the docs name but no entry exports
  (`Node`, `Edge`, `DebugOptions`, `LayoutEngine`, `RendererPlugin`) are
  imported from their modules, through a named list in the test. That list is
  part of the AD-7 ruling. The test asserts that the module has no
  diagnostics. Any diagnostic code it ignores is listed in the test with the
  reason.
- **Why:** under `strictFunctionTypes`, mutual assignability catches all three
  of the issue's errors: `null` in place of `undefined` as a parameter, a
  missing `| undefined` in a return type, and `string` in place of
  `string | Uint8Array`. It also accepts an inline type that is structurally
  the same as the source's alias, for example `{ yAxis?: 'up' | 'down' }` for
  `GeometryOptions`. Evidence: the prototype
  ([harness/signatures.proto.mjs](harness/signatures.proto.mjs)) flags
  `parse`, `setTextMeasurer`, `getTextMeasurer` and `RenderError`. The source
  declares `RenderError.type: GvErrorType`. The prototype also gave TS2515 on
  the doc's `RenderError`/`InternalError`, which omit the abstract
  `friendlyMessage`. Its `renderWithContext` flag came from the doc's own
  `class GvcContext` shadowing the real one. A probe with the real
  `GvcContext` passes, hence the separate class namespace.
- **Known limit:** an optional parameter the docs leave out still passes. The
  doc's `renderWithContext` omits `inlineImages = false`
  (`src/gvc/device.ts:440`). T2 adds it by hand.
- **Rejected:**
  - Comparing `checker.signatureToString` output as text. Aliases and inline
    types print differently, so most correct entries would fail.
  - Comparing typedoc JSON. It has the same alias problem, and it needs a
    second tool in the test.

### AD-3: samples type-check as modules, with prose markers for exceptions

- **Decision:** `test/docs/api-samples.test.ts` compiles every `ts`/`js` fence
  that imports `@knowvah/dot-engine…` in `README.md` and
  `docs-site/guide/*.md` (English only). Each fence is its own virtual module.
  Together they form one program, whose `paths` map the three specifiers to
  the `src/` entries. Its options are `strict`, `module`/`moduleResolution
  nodenext`, `target es2024`, `lib` es2024 + dom + dom.iterable, `types:
  ['node']` and `skipLibCheck`. An English-page HTML comment on the line just
  before a fence adjusts that one fence:
  - `<!-- ts-check: prelude <ts> -->` puts declarations in front of the
    fence, such as `declare const g: Graph;` with its `import type`.
  - `<!-- ts-check: skip <reason> -->` leaves the fence out. The reason is
    required, and the test fails on an empty one.
  A failure names the file, the fence's line, and the diagnostic.
- **Why:** fence bodies on translated pages must equal English byte for byte
  (AD-5). A marker in the prose fixes a sample without changing its fence, so
  23 locale copies stay untouched. Markdown-it passes HTML comments through,
  and they do not render. Evidence: the prototype
  ([harness/samples.proto.mjs](harness/samples.proto.mjs)) found 42 importing
  fences, and these 8 fail. Line numbers are at the base:
  - `api.md:384`: `fetchLogoBytesSync`
  - `browser.md:79`: `dot`
  - `browser.md:127`: `self.fonts` (Worker)
  - `build-a-graph.md:109`: `render` imported twice in one fence
  - `images.md:157`: `g`
  - `recipes.md:58`: `g`
  - `text-measurement.md:39`: `canvas` (optional peer, not installed)
  - `xdot-drawops.md:15`: `setFillColor`
- **Rejected:** writing setups into the fence bodies, which changes fences on
  every locale. A marker in the info string: translation-lint compares info
  strings, and VitePress would read the language as `ts check`. Compiling all
  samples as one script, because the samples redeclare each other's names.

### AD-4: the typedoc check is a vitest test that runs typedoc

- **Decision:** `test/docs/api-typedoc.test.ts` runs
  `node_modules/.bin/typedoc --emit none --validation.notExported false
  --validation.notDocumented --treatValidationWarningsAsErrors --logLevel
  Warn` with `spawnSync` (timeout 120 s). It asserts exit 0 and no warning
  lines, and on failure prints the warnings. The `typedoc.json` stays as it
  is.
- **Why:** inside `npm test`, every later queue mission's gate 2 catches an
  undocumented export, not only CI. `--emit none` writes nothing. Planning
  timed the run at 3.1 s, and on today's source it exits 4 with 127
  `notDocumented` warnings. `invalidLink` stays on (0 today).
  `notExported` is off because its 19 warnings are the AD-7 ruling, not
  missing comments.
- **Rejected:** a CI-only step, which queue missions would not see before a
  PR. typedoc's programmatic API: more code for the same result.

### AD-5: locale pages mirror fences only

- **Decision:** after each task that edits an English fence, run
  [harness/mirror-fences.mjs](harness/) (T1 writes it) against the base sha.
  For each edited English page, it aligns the base fences with the current
  ones (LCS over info + body). It then rebuilds each of the 23 locale copies
  from that copy's base version: a fence replaced in English is replaced in
  the same place, an inserted fence goes directly after the locale's copy of
  the preceding English fence (or before its first fence), and a deleted
  fence is removed. Prose and `sourceHash` are not touched. Running it again
  from the base gives the same result.
- **Why:** `checkFences` (`test/helpers/docs.ts:194`) compares every locale
  page's fences with the current English page, stale or not. So any English
  fence edit fails `npm test` for 23 locales unless their fences change too.
  The issue rules out translation in this change ("English only … leave
  their `sourceHash` alone, and file one follow-up"). Mirroring keeps both the
  lint and that boundary. Locale readers get corrected code, and the stale
  banner still shows because the hash is unchanged. Evidence: the lint code
  above. Earlier English API edits (aac73314, 37699110) changed all 23 locales
  in the same commit.
- **Rejected:**
  - Translating the 23 locales now, as aac73314 did: the issue forbids it.
  - Making translation-lint skip fences on stale pages. That changes what the
    lint enforces, which is the maintainer's call. T8's follow-up issue
    raises it as an option.

### AD-6: source comments only, bundles identical

- **Decision:** T6 and T7 add TSDoc comments to the 127 members typedoc names,
  with no token outside comments changing. Each comment states the unit
  (points or inches), the y direction where a coordinate appears, and when
  an optional field is absent. `src/api/geometry.ts` (463 lines) and
  `src/parser/index.ts` (490 lines) are near the 500-line limit the
  complexity hook enforces. Use one-line `/** … */` comments there, and
  same-line comments if those are still too long. Gate 5 asserts that
  `git diff <base> -- src` touches only comment lines, and that the base and
  head `dist/index.js`, `dist/api.js` and `dist/render.js` have equal sha256.
  esbuild drops non-legal comments.
- **Why:** the issue says "Comments only; no signature changes" and "rendered
  output cannot change". Equal bundles are the proof.
- **Rejected:** splitting a file to make room, which is a non-comment `src/`
  change.

### AD-7: two follow-up issues, filed by T8

- **Translations:** labels `documentation` and `follow-up`. It lists the
  edited English pages, says the locale fences are mirrored, and offers the
  lint option from AD-5.
- **Unexported referenced types:** labels `needs-ruling` and `documentation`.
  It lists the 19 types with the member that references each: `Expectation`,
  `DebugOptions`, `Edge`, `AttrKind`, `GraphInfo`, `GraphKind`, `Node`,
  `SvgParserLike`, `RendererPlugin`, `IdMap`, `XdotLinearGrad`,
  `XdotRadialGrad`, `XdotRect`, `XdotPolyline`, `XdotText`, `XdotFont`,
  `XdotImage`, `DotEngineErrorOptions` and `LayoutEngine`. The question is
  whether to export them, which adds API. Re-measure the list in T8.

## Operational readiness

- **Observability:** N/A. No runtime code changes. A failing check prints the
  missing names, the file and line, and the diagnostic.
- **Rollback:** Reversible: revert the commit. Nothing persists.
- **Scalability:** about 10 s more per `npm test` run (three compiler programs
  of about 2 s each plus typedoc at 3 s, in parallel workers).
- **Failure modes:** (1) an export is added without docs: `api-exports` and
  `api-typedoc` fail and name it. (2) A signature changes: `api-signatures`
  names the doc line. (3) An English fence is edited without mirroring:
  translation-lint fails for 23 locales, as it does today.
- **Backwards compatibility:** no API or type change. The published `.d.ts`
  files gain comments.

## Baseline

At `6c038b80` on 2026-12-15: `npm run typecheck` exit 0; `npm test` 709
files, 18404 tests passed; `npm run docs:build` exit 0 (43 s), tree clean
after. typedoc with `--validation.notDocumented`: 127 + 19 warnings, 0
errors.
