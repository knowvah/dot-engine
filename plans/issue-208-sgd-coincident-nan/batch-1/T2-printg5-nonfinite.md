# T2: printG5 prints C's %.5g for nan, inf and -0

## Context

C's plain writer prints every coordinate with `printdouble`, which is `"%.5g"`
(`lib/common/output.c:66-74`). macOS printf gives `nan` (also for a NaN with
the sign bit set), `inf`, `-inf` and `-0` (checked at planning with a C
program). `printG5` (`src/render/map.ts:103`) returns `String(v)` for 0 and for
non-finite values: `NaN`, `Infinity`, `-Infinity`, and `0` for −0.
`src/util/printf-round.ts:89` `printfNonFinite` already models the same libc
for `%f`/`%g`, but it is not exported.

## Task

1. Red tests first: in `src/render/map.branch.test.ts`, change the assertions
   at `:72-74` to `nan`, `inf`, `-inf`, add `printG5(-0) === '-0'` and
   `printG5(0) === '0'`, and add one `writePlain`-level assertion with a NaN
   node position.
2. `printG5`: NaN → `nan`, ±inf → `inf`/`-inf` (export and reuse
   `printfNonFinite`, or keep a local copy with a `@see` to it), −0 → `-0`,
   +0 → `0`.
3. Add plain and plain-ext assertions to `src/layout/neato/sgd-coincident.test.ts`
   against `harness/native/repro.plain` / `.plain-ext`.
4. Head bundle, then `compare.mjs`: expect 18 SAME. Journal the output into
   `harness/results-head.txt`.
5. Commit `fix(T2): …`.

## Write-set

`src/render/map.ts`, `src/render/map.branch.test.ts`, `src/util/printf-round.ts`
(export only), `src/layout/neato/sgd-coincident.test.ts`,
`plans/issue-208-sgd-coincident-nan/harness/results-head.txt` (new), this
mission's `decision-journal.md`.

## Read-set

`src/render/map.ts:60-130` and the plain writers (`:277-420`);
`src/util/printf-round.ts:80-95`; `src/render/map.branch.test.ts:60-80`;
`~/git/sseely/graphviz-carried-1612/lib/common/output.c:60-110`.

## Acceptance criteria

- Given `printG5(NaN)`, `printG5(Infinity)`, `printG5(-Infinity)`,
  `printG5(-0)`, then the results are `nan`, `inf`, `-inf`, `-0` (red on the
  base).
- Given finite values, then output is unchanged (the existing `printG5` tests
  pass untouched).
- Given `harness/repro.gv` with neato, then plain and plain-ext equal native.
- Given `compare.mjs` on the head bundle, then all 18 jobs print SAME.

## Quality bar

`npm run typecheck` clean. The touched test files pass.

## Observability requirements

N/A: no new observable operations.

## Rollback notes

Reversible: restore `map.ts`, `printf-round.ts` and the tests to the base.
