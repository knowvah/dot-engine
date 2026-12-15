<!-- SPDX-License-Identifier: EPL-2.0 -->

# T1: concSlope calls libmAtan2

**Agent:** inline. **Depends on:** nothing.
**Commit:** `fix(T1): use the correctly rounded atan2 model in conc_slope`.

## Context

`concSlope` (`src/common/splines-path-shared.ts:54-88` at the base) ports
`lib/common/splines.c:conc_slope` and calls `Math.atan2` four times
(lines 76, 78, 83, 85). The ruling ([AD-1](../decisions.md#ad-1-swap-all-four-atan2-calls-in-concslope-nothing-else))
swaps all four to `libmAtan2` (`src/common/libm-atan2.ts`). The planning swap
passed every existing test ([evidence](../decisions.md#planning-evidence)).

## Write-set

| File | Change |
|---|---|
| `src/common/splines-path-shared.test.ts` | AD-2's four tests, written first (red on the base) |
| `src/common/splines-path-shared.ts` | import `libmAtan2`; the four calls; the `concSlope` doc comment says the angles use the correctly rounded model (ruling on #370) |
| `src/layout/dot/conc-slope-2764.test.ts` | AD-3: `toBe` on `NATIVE_SMODE_CONC_SLOPES`, drop `ULP_1_TO_2`, comments name carried 16.1.3 and the model; the "Code review" comment above `NATIVE_CONC_SLOPES` (V8 vs libm, bit-exact) reworded for the model |
| `src/common/libm-atan2.ts` | header: "The ruling on #209 models `atan2` at fdp's port sites only" also names dot's `conc_slope` (ruling on #370); add `@see lib/common/splines.c:conc_slope` |
| `src/common/libm-atan2.test.ts` | only if a comment there contradicts the new scope (the `conc_slope input of #301` test stays) |

## Read-set

- `src/common/splines-path-shared.test.ts:60-176` (helpers `node`, `withEdges`; the existing block's convention)
- `src/layout/dot/conc-slope-2764.test.ts:190-205, 380-415`
- `src/common/libm-atan2.ts:1-40`
- `~/git/graphviz-16.1.3/lib/common/splines.c` (`conc_slope`)

## Steps

1. **Red.** For each branch pick inputs whose `atan2` call(s) differ between
   `Math.atan2` and `libmAtan2`, and where python3 `math.atan2` equals
   `libmAtan2` (check both in a scratch script under `$TMPDIR`). Seeds: the
   issue's `(-72, -3.956822370393837)`, `(-72, -27.5)`, `(-44.4, -72)`. For the
   fallbacks (`atan2(y, x)` and `atan2(-y, -x)` of the node's own coordinates)
   search node coordinates. Write the expected `concSlope` results as literals
   from python3 (`(m_in + m_out) / 2.0`, computed in python), with a comment
   naming each `atan2` call and its python value. Run the file: the four new
   tests fail, the others pass.
2. **Green.** Swap the four calls; add the import. Run both test files.
3. AD-3 edits in `conc-slope-2764.test.ts`; `libm-atan2.ts` header. Grep that
   `ULP_1_TO_2` has no other user before removing it.
4. Gates 1 and 2 (journal). Commit.

## Acceptance criteria

- Given the base, when the four new tests run, then each fails; given the head,
  then each passes, and every test in `splines-path-shared.test.ts` and
  `conc-slope-2764.test.ts` passes.
- Given the head, when `grep -c "libmAtan2(" src/common/splines-path-shared.ts`
  runs, then it prints 4, and `grep -c "Math.atan2" src/common/splines-path-shared.ts`
  prints 0.
- Given the smode probe, when the 2764 file's test runs, then each slope is
  asserted with `toBe` against native's value.
- Given `src/common/libm-atan2.ts`, when its header is read, then it names
  `lib/common/splines.c:conc_slope` beside the two fdp sites.

## Interface contracts

None: `concSlope(n: Node): number` keeps its signature.

## Observability requirements

N/A: no new observable operations.

## Rollback notes

Reversible: revert the commit.
