# T2: the xdot and svg comparators compare non-finite numbers exactly

## Context

The README's mechanism: eight `Math.abs(a - b) > tolerance` sites pass a NaN delta, and both
files' `extractNumbers` drop `inf`/`nan`
([AD-3](../decisions.md#ad-3-every-numeric-comparison-in-compare-xdot-and-comparets-goes-through-numdelta)).

## Task

1. Write the tests first (red):
   - in `test/golden/compare-xdot.test.ts`, a `describe` block reading
     `plans/issue-201-comparator-nonfinite/harness/out/1221.osage.xdot` (native, carried
     oracle);
   - a new `test/golden/compare-svg-nonfinite.test.ts` reading `1221.osage.svg` from the
     same directory (compare.ts keeps its in-source tests; a separate file keeps the
     fixture read out of the module).
2. `compare-xdot.ts`: delete `extractNumbers` (`:255-267`), import `extractNumbers` and
   `numDelta` from `./compare-numeric.js`, and use `numDelta` at `:398` and `:463`.
3. `compare.ts`: delete `extractNumbers` (`:60-69`), import both, and use `numDelta` at
   `:161`, `:185`, `:207` and `:245`. Leave `parseNumber` and `extractPathCommands` as they
   are (README, out of scope).

## Write-set

`test/golden/compare-xdot.ts`, `test/golden/compare.ts`, `test/golden/compare-xdot.test.ts`,
`test/golden/compare-svg-nonfinite.test.ts` (new).

## Read-set

`test/golden/compare-xdot.ts:255-267,380-480`, `test/golden/compare.ts:51-94,150-260`,
[harness/blind-spot.mts](../harness/blind-spot.mts), `test/golden/compare-json-nonfinite.test.ts`
(the pattern to follow).

## Acceptance criteria

- Given native 1221 xdot against itself, and native 1221 svg against itself, when compared,
  then each passes with no diff.
- Given native 1221 xdot with the cluster `_draw_`'s first `nan` changed to `5`, or `bb`
  changed to `""`, or `bb` changed to `"inf,inf,inf,inf"`, when compared with the original,
  then each fails with a diff on that op or attribute (`kind` `numeric` for the op and the
  `inf` case, `structural` count for the empty `bb`).
- Given native 1221 svg with the cluster `points` emptied, or `inf,nan nan,nan` changed to
  `inf,inf nan,nan`, when compared with the original, then each fails with a diff on
  `@points`.
- Given an svg `path` whose `d` is `Mnan,infC1,2 3,4 5,6` against one with `Minf,nanC1,2 3,4
  5,6`, when compared, then it fails on `@d[0]` and `@d[1]`; against itself it passes. (Keep
  one `nan` on each side: `extractPathCommands` reads its `a` as a command, so unequal `nan`
  counts give a command-list diff instead.)
- Given `npx tsx plans/issue-201-comparator-nonfinite/harness/blind-spot.mts`, then all six
  rows print `pass false`.

## Quality bar

Assertions name the diff path and kind. Existing compare-xdot and compare tests pass with no
edit. Typecheck clean.

## Observability requirements

N/A — no new observable operations (test tooling).

## Rollback notes

Reversible: revert the commit.

## Commit

`test(T2): compare non-finite numbers exactly in xdot and svg`
