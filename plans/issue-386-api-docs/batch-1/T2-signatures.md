<!-- SPDX-License-Identifier: EPL-2.0 -->

# T2: signature check, and the wrong signatures

## Context

Decision [AD-2](../decisions.md#ad-2-signature-check-mutual-assignability-in-ambient-namespaces).
Prototype: [../harness/signatures.proto.mjs](../harness/signatures.proto.mjs).
Planning verified the source:

- `setTextMeasurer(m: TextMeasurer | undefined)`: `null` throws
  `ERR_INVALID_ARG_TYPE` (`src/common/textmeasure-factory.ts:40-49`).
- `getTextMeasurer(): TextMeasurer | undefined`: `undefined` unless the
  caller set one (`:52-54`).
- `parse(src: string | Uint8Array)` (`src/parser/index.ts:251`).
- `RenderError.type: GvErrorType` (`src/errors.ts:137`).
- The device `render(ctx, g, format, inlineImages = false)`
  (`src/gvc/device.ts:440`).
- With no override, Node uses `EstimateTextMeasurer`. LUT is opt-in only
  (`textmeasure-factory.ts:100-115`). The comment at `src/index.ts:164-167`,
  above the `setTextMeasurer` export, says "browser canvas → Node LUT by
  default", which is wrong.

## Task (TDD)

1. Write `test/docs/api-signatures.test.ts` per AD-2, using T1's helper. Give
   it one `it` per api.md fence (label `api.md:<line>`), with a 60 s timeout.
2. Red run in `$TMPDIR/base386` (T1 step 4). Expect failures for `parse`,
   `setTextMeasurer`, `getTextMeasurer` and `RenderError.type`, plus TS2515
   on the doc's `RenderError`/`InternalError`. `renderWithContext` must
   pass, because of the separate class namespace; if it fails, diagnose it.
   Journal the exact output. Any other failure: diagnose it as a doc or
   check defect, and fix it.
3. Fix `docs-site/guide/api.md`, fences and prose:
   - `parse(dotSource: string | Uint8Array): Graph`. T3 writes the prose about
     byte input. Here, fix only the signature and the `TypeError` sentence.
   - `setTextMeasurer(measurer: TextMeasurer | undefined)`, and "clears with
     `undefined`; `null` throws `ERR_INVALID_ARG_TYPE`".
   - `getTextMeasurer(): TextMeasurer | undefined`, and "`undefined` unless
     the caller set one".
   - `RenderError`: `readonly type: GvErrorType`, with a comment naming the
     values it takes. Read `src/errors.ts` to find out which ones.
     `friendlyMessage` on the doc classes, so that the block compiles.
   - `renderWithContext(ctx, g, format, inlineImages?: boolean)`, with one
     line on what the flag does (read `device.ts`).
4. Fix the comment in `src/index.ts` (comment lines only): browser canvas,
   Worker OffscreenCanvas, otherwise `EstimateTextMeasurer`, with LUT
   opt-in. Match `textmeasure-factory.ts:1-20`.
5. Run `mirror-fences.mjs <base>`. Then `npx vitest run
   test/docs/translation-lint.test.ts test/docs/api-signatures.test.ts` must
   be green.
6. Gates 1 and 2. Commit `test(T2): check api.md signatures against the source`.

## Write-set

`test/docs/api-signatures.test.ts` (create), `docs-site/guide/api.md`,
`docs-site/<23 prefixes>/guide/api.md` (fences only, by the tool),
`src/index.ts` (comment lines only).

## Read-set

`docs-site/guide/api.md:28-260`, the source lines listed above, and
`test/helpers/api-docs.ts`.

## Acceptance criteria

- Given the base api.md, when the test runs, then it fails naming `parse`,
  `setTextMeasurer`, `getTextMeasurer` and `RenderError`.
- Given a doc that changes `opts?: RenderOptions` to `opts: RenderOptions` in
  `render`, when the test runs, then it fails (try it, journal it, revert it).
- Given the head, when the test and translation-lint run, then both pass.
- Given `git diff <base> -- src/index.ts`, then only comment lines differ.

**Observability:** N/A — no new observable operations.
**Rollback:** Reversible (revert the commit).
