<!-- SPDX-License-Identifier: EPL-2.0 -->

# T6: comment the api-layer members

## Context

Decision [AD-6](../decisions.md#ad-6-source-comments-only-bundles-identical).
Get the list with `npx typedoc --emit none --validation.notExported false
--validation.notDocumented --logLevel Warn`. At planning, typedoc named 127
members, 115 of them distinct (a member exported from two entries is named
twice). This task covers:

| File | Lines | Warnings |
|---|---|---|
| `src/api/geometry.ts` | 463 | 34 |
| `src/api/builder.ts` | 402 | 13 |
| `src/api/read-graph.ts` | 193 | 5 |

Most of these members are described in their parent's comment and have no
comment of their own. One example is `BoundsGeometry.x/y/width/height` at
`geometry.ts:56-69`. Another is the single `@property yAxis` tag at
`geometry.ts:50`, which typedoc does not attach to the member. Move or
restate that text on each member.

## Task

1. Give each named member a TSDoc comment. State the unit (points; inches only
   where the model value is returned unconverted), the y direction (with
   `yAxis: 'down'`, the default, y grows downward from the top-left; with
   `'up'`, the native lower-left frame; read `geometry.ts:1-55`), and when an
   optional field is absent. Keep the existing parent comments, trimmed only
   where text moves onto a member.
2. Change nothing but comments: no token outside a comment, no reorder, no
   blank-line churn in code. `geometry.ts` must stay ≤ 500 lines. Use
   one-line `/** … */` comments there, and same-line comments if needed
   (stop 6 if it still does not fit).
3. Rerun typedoc. None of these three files may appear in a warning.
4. Gates 1 and 2. `npx vitest run test/docs` (the T2–T5 checks still pass).
   Commit `docs(T6): comment the api-layer public members`.

## Write-set

`src/api/geometry.ts`, `src/api/builder.ts`, `src/api/read-graph.ts`
(comments only).

## Read-set

The three files, `docs/adr/0007-read-graph-api.md:24-60` (read-graph rules),
and `docs-site/guide/types.md:90-225` (the geometry wording to agree with).

## Acceptance criteria

- Given typedoc on the head, when it runs, then no warning names one of these
  files.
- Given `git diff <base> -- src/api`, when it is read, then every changed
  line is a comment line. `npm run build:js` on the base and the head gives
  `dist/api.js` with equal sha256 (as gate 5 does for all three bundles).
- Given the three files, then each is ≤ 500 lines.

**Observability:** N/A — no new observable operations.
**Rollback:** Reversible (revert the commit).
