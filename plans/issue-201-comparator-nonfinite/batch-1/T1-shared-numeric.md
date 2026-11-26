# T1: shared numeric helpers

## Context

#144 fixed the json comparator with `numDelta`, `tokenValue` and an `extractNumbers` that
reads `inf`/`nan` (`test/golden/compare-json.ts:181-201`). The xdot and svg comparators
need the same rule (#201), and compare-json imports compare-xdot, so the helpers move to a
module of their own ([AD-1](../decisions.md#ad-1-one-shared-numeric-module-for-the-json-xdot-and-svg-comparators)).

## Task

1. Write `test/golden/compare-numeric.test.ts` first (red), covering the acceptance
   criteria below.
2. Create `test/golden/compare-numeric.ts` (SPDX header, a short note citing #144 and
   #201) with the three exports of the [batch interface](overview.md), moved from
   compare-json, and the token pattern of
   [AD-2](../decisions.md#ad-2-the-non-finite-token-is-guarded-by-lowercase-letters-not-b).
3. In `compare-json.ts`, delete the three local functions and import them. Keep its
   section comment pointing at the new module.

## Write-set

`test/golden/compare-numeric.ts` (new), `test/golden/compare-numeric.test.ts` (new),
`test/golden/compare-json.ts`.

## Read-set

`test/golden/compare-json.ts:135-201`, `test/golden/compare-json-nonfinite.test.ts`,
[decisions.md](../decisions.md) AD-1 and AD-2.

## Acceptance criteria

- Given `numDelta(NaN, NaN)`, `numDelta(Infinity, Infinity)` and `numDelta(-Infinity,
  -Infinity)`, then each is 0; given `numDelta(NaN, 5)`, `numDelta(5, NaN)`,
  `numDelta(NaN, Infinity)` and `numDelta(Infinity, -Infinity)`, then each is `Infinity`;
  given `numDelta(1, 1.004)`, then it is `Math.abs(1 - 1.004)`.
- Given `extractNumbers("inf,-inf inf,nan nan,nan nan,-inf inf,-inf")`, then it returns
  ten values in that order with the right signs.
- Given `extractNumbers("Mnan,infCinf,-nan 1,2")`, then it returns
  `[NaN, Infinity, Infinity, NaN, 1, 2]` (a `-nan` reads as NaN).
- Given `extractNumbers("infinity banana nanx")`, then it returns `[]`.
- Given the existing `compare-json.test.ts` and `compare-json-nonfinite.test.ts`, then both
  pass with no edit.

## Quality bar

Assertions on exact values (`Object.is` or `toEqual` with NaN). Complexity limits per the
hook. Typecheck clean.

## Observability requirements

N/A — no new observable operations (test tooling).

## Rollback notes

Reversible: revert the commit.

## Commit

`refactor(T1): share compare-json's numeric helpers in compare-numeric`
