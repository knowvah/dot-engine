<!-- SPDX-License-Identifier: EPL-2.0 -->

# T1: `libmAtan2`, a correctly rounded atan2

**Agent:** inline. **Depends on:** none. **Commit:** `feat(T1): add a correctly
rounded atan2 model` (per-task commit; squashed at the end by T3).

## Context

fdp's clustered drift starts where V8's `Math.atan2` and the oracle's macOS libm
return different last bits on equal arguments (#142, `.agent-notes/issue-142.md`).
The ruling on #209 asks for a correctly rounded `atan2` model. This task builds
and proves the model only; T2 wires it in.

## Write-set

| File | Action |
|---|---|
| `src/common/libm-atan2.ts` | Create: `libmAtan2(y, x)` per [AD-1](../decisions.md#ad-1-a-bigint-ziv-atan2-written-here-from-published-algorithms) and [AD-3](../decisions.md#ad-3-correctly-rounded-on-every-input-no-hybrid) |
| `src/common/libm-atan2.test.ts` | Create (write first: red) |
| `test/helpers/atan2-vectors.ts` | Create: fixture per [AD-4](../decisions.md#ad-4-verification-in-three-layers) layer 1 |
| `plans/issue-209-fdp-libm-atan2/harness/*` | Adjust the planning harness if it needs fixing; journal each change |

## Read-set

- `src/common/libm-hypot.ts` (whole, 40 lines): header style, `@see` lines.
- `src/common/libm-hypot.test.ts:1-10`, `test/helpers/hypot-vectors.ts:1-20`,
  `test/helpers/hexfloat.ts`: the fixture pattern.
- `src/xdot/strtod.ts:55-95`: existing BigInt-to-double handling.
- `harness/atan2-cr.py`, `harness/atan2-native.c`, `harness/atan2-model.ts`.

## Interface contract (consumed by T2)

```ts
/** Correctly rounded atan2(y, x); special operands as C99 Annex F. */
export function libmAtan2(y: number, x: number): number;
```

Pure, no module state except the π cache. Returns a `number`; `-0` for a
negative-zero result, as Annex F requires.

## Steps

1. Generate the fixture inputs (AD-4 layer 1) and their results with
   `python3 harness/atan2-cr.py cr`; the special-value rows (zeros of both signs,
   infinities, NaN in every combination) take their expected values from
   `atan2-native` (black box) and must equal `Math.atan2`'s.
2. Write `libm-atan2.test.ts` (fails: no module). Use `Object.is` so signed zeros
   count. Include one test that names an input where `Math.atan2` misses the
   correctly rounded value, so the test shows why the model exists.
3. Implement AD-1. State the error bound `E` and its derivation in a comment
   next to the constant (each truncation, each square root, the series tail,
   π's error times its multiplier). Keep each function within the complexity
   hook; split helpers by algorithm step.
4. Header: SPDX line; a JSDoc that says what it models, the planning evidence
   (Apple not correctly rounded on about 0.34% of random inputs, V8 off on about
   10%), the algorithms and their sources, and
   `@see lib/fdpgen/layout.c:getEdgeList`, `@see lib/fdpgen/tlayout.c:initPositions`,
   `@see docs/known-divergences.md (host libm)`.
5. AD-4 layer 2: run the 100,000-input sample through `harness/atan2-model.ts`,
   `atan2-cr.py cr` and `atan2-native`; `atan2-cr.py cmp` all three. Journal the
   counts and the timing of the model over the sample.

## Acceptance criteria

- Given each fixture row, when `libmAtan2(y, x)` runs, then the result is
  `Object.is`-equal to the row's expected value.
- Given the 100,000-input sample, when the model and `atan2-cr.py cr` run, then
  0 results differ; and the model's mismatches against `atan2-native` are the
  same inputs as the correctly rounded value's mismatches.
- Given any NaN, zero or infinite operand, when `libmAtan2` runs, then it
  returns `Math.atan2`'s value, which equals `atan2-native`'s.
- Given a result below `2^-1022`, when `libmAtan2` runs, then it is rounded once
  on the subnormal grid (a fixture row proves it).
- Given gates 1-4, when run, then all pass.

## Quality bar

Strict TypeScript, no `any`; branch coverage of the new module ≥ 90%
(`npx vitest run --coverage src/common/libm-atan2.test.ts`).

## Observability requirements

N/A: no new observable operations (a pure library function).

## Rollback notes

Reversible: revert the commit. The module has no caller until T2.
