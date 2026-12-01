# Batch 1: the shared helper and its two new users

T1 moves #144's helpers into `test/golden/compare-numeric.ts` and widens the token
pattern. T2 makes compare-xdot and compare.ts use it. T2 needs T1's exports, so run them
in order, one commit each.

| ID | Description | Agent | Writes | Depends On | Done |
|---|---|---|---|---|---|
| T1 | shared `numDelta` / `tokenValue` / `extractNumbers` | direct | `test/golden/compare-numeric.ts`, `test/golden/compare-numeric.test.ts`, `test/golden/compare-json.ts` | — | [x] |
| T2 | xdot and svg comparators use it | direct | `test/golden/compare-xdot.ts`, `test/golden/compare.ts`, `test/golden/compare-xdot.test.ts`, `test/golden/compare-svg-nonfinite.test.ts` | T1 | [x] |

Interface T1 → T2 (exports of `test/golden/compare-numeric.ts`):

```ts
/** 0 when equal or both NaN; Infinity when exactly one is non-finite or the
 *  infinities differ in sign; else Math.abs(a - b). */
export function numDelta(a: number, b: number): number;
/** A decimal token, or a signed `inf` / `nan`. */
export function tokenValue(tok: string): number;
/** Every number token in `s`, in order, with `inf`/`nan` read per AD-2. */
export function extractNumbers(s: string): number[];
```
