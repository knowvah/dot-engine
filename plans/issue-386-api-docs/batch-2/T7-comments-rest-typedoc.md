<!-- SPDX-License-Identifier: EPL-2.0 -->

# T7: comment the remaining members; the typedoc check

## Context

Decisions [AD-4](../decisions.md#ad-4-the-typedoc-check-is-a-vitest-test-that-runs-typedoc)
and [AD-6](../decisions.md#ad-6-source-comments-only-bundles-identical).
Files left after T6, with typedoc's warning counts at planning:

| File | Lines | Warnings |
|---|---|---|
| `src/xdot/types.ts` | 158 | 33 (union members' fields, e.g. `XdotColor`'s `ling`/`ring`) |
| `src/parser/index.ts` | 490 | 8 (near the limit: one-line or same-line comments) |
| `src/common/textmeasure.ts` | 393 | 8 |
| `src/async/render-async.ts` | 206 | 8 |
| `src/errors.ts` | 288 | 7 |
| `src/async/fonts.ts` | 61 | 4 |
| `src/gvc/image-resolver.ts` | 168 | 2 |
| `src/gvc/context.ts` | 408 | 2 |
| `src/common/htmltable-types.ts` | 298 | 2 |
| `src/async/render-into.ts` | 115 | 1 |

`src/xdot/types.ts` mirrors graphviz's `xdot.h`. For each field, name its C
counterpart (`@see lib/xdot/xdot.h:<struct>`) and its unit (points; xdot's y
is graphviz's y-up frame unless the port flips it; read `docs-site/guide/xdot-drawops.md`).

## Task (TDD)

1. Write `test/docs/api-typedoc.test.ts` per AD-4. It spawns the repo's
   `node_modules/.bin/typedoc` from the repo root, with a timeout of 120 s, and
   on failure prints the warning lines.
2. Red run in `$TMPDIR/base386`. Expect exit 4 with 127 `notDocumented`
   warnings, and journal the count. If the count differs, diagnose it before
   going on.
3. Comment the files above under AD-6's rules, exactly as T6 did.
4. The test passes on the head. Gates 1 and 2, and `npx vitest run test/docs`.
   Commit `test(T7): fail when a public member has no comment`.

## Write-set

`test/docs/api-typedoc.test.ts` (create), and the ten files above (comments
only).

## Read-set

The ten files, `typedoc.json`, and `docs-site/guide/xdot-drawops.md:1-60`.

## Acceptance criteria

- Given the base source, when the test runs, then it fails with 127
  warnings.
- Given the head, when the test runs, then typedoc exits 0 with no warning.
- Given a new exported interface field with no comment in a scratch edit, when
  the test runs, then it fails naming it (try it, journal it, revert it).
- Given `src/parser/index.ts`, then it is ≤ 500 lines.

**Observability:** N/A — no new observable operations.
**Rollback:** Reversible (revert the commit).
