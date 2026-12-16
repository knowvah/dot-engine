<!-- SPDX-License-Identifier: EPL-2.0 -->

# T4: export-coverage check, and the remaining six types

## Context

Decision [AD-1](../decisions.md#ad-1-export-coverage-is-derived-from-the-compiler-not-from-a-hand-list).
Prototype: [../harness/exports.proto.mts](../harness/exports.proto.mts) and
[../harness/coverage-rule.proto.mjs](../harness/coverage-rule.proto.mjs). On
the base, 12 names are missing. T3 documents six of them. The six left:

| Type | Source |
|---|---|
| `AsyncImageSize` | `src/async/render-async.ts:35` |
| `AsyncImageBytes` | `src/async/render-async.ts:38` |
| `AsyncRenderResult` | `src/async/render-async.ts:56` |
| `AsyncSvgResult` | `src/async/render-async.ts:62` |
| `RenderSvgIntoResult` | `src/async/render-into.ts:37` |
| `TextVariantFlags` | `src/common/textmeasure.ts:46` |

## Task (TDD)

1. Write `test/docs/api-exports.test.ts` per AD-1. It gets one `it` per
   entry, so a failure names the entry and every missing name. Timeout
   60 s.
2. Red run in `$TMPDIR/base386`. Expect exactly the 12 names from the
   [README](../README.md#objective), and journal them.
3. `types.md`: document the six. The async result and image-hook types go
   beside the async render docs (create a "Render (async)" subsection under
   the render section, or extend the existing one). `TextVariantFlags` goes
   beside `TextMeasurer`/`TextSize`, whose fence at `types.md:385-410`
   already shows the `flags` shape inline. Use one fence per type, copied
   from the source without comments, and one prose line each. In `api.md`,
   point the `renderAsync`, `renderSvgAsync` and `renderSvgInto` signatures
   at these names where the source uses them. The signature check must stay
   green.
4. Run `mirror-fences.mjs <base>`, then translation-lint, the T2 test and the
   new test. Gates 1 and 2. Commit `test(T4): check that every export is
   documented`.

## Write-set

`test/docs/api-exports.test.ts` (create), `docs-site/guide/{api,types}.md`,
the same two pages under the 23 locale prefixes (fences only, by the tool).

## Read-set

The six source lines above, `docs-site/guide/types.md:225-480`,
`docs-site/guide/api.md:205-240` and `:400-430`, and `test/helpers/api-docs.ts`.

## Interface contracts

None consumed later. A later export added without docs fails this test.

## Acceptance criteria

- Given the base pages, when the test runs, then it fails listing exactly the
  12 names.
- Given the head, when an export is added to `src/api/index.ts` in a scratch
  edit, then the test fails naming it (try it, journal it, revert it).
- Given the head, when the test, the T2 test and translation-lint run, then
  all pass.

**Observability:** N/A — no new observable operations.
**Rollback:** Reversible (revert the commit).
