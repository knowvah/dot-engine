<!-- SPDX-License-Identifier: EPL-2.0 -->

# T1: rank and node separation

**Agent:** inline. **Depends on:** none.
**Commit:** `fix(common): read and saturate ranksep as graph_init does`

## Context

`graph_init` stores both separations with `d2i(round(INCH2PS(xf)))`. The port saturates
only `nodesep`, and reads `ranksep` with `parseFloat`.

## Write-set

| File | Change |
|---|---|
| `src/common/graph-init.ts` | `parseSepAttrs` and its doc |
| `src/common/graph-init.nodesep.test.ts` | rename to `graph-init.sep.test.ts` (`git mv`), add the `ranksep` cases |
| `src/layout/dot/rank.ts` | `edgelabelRanks`, the last line |
| `src/layout/dot/rank.branch.test.ts` | the wrap, beside the existing `edgelabelRanks` tests |

## Read-set

`src/common/graph-init.ts:65-146`, `src/common/arith.ts:63-80`,
`src/common/scan-doubles.ts:lateDouble`, `src/xdot/strtod.ts` (`isSpace`, `scanStrtod`),
`src/layout/dot/rank.ts:135-147`; C `lib/common/input.c:660-676`,
`lib/dotgen/rank.c:167-178`. Decisions: AD-2, AD-3, AD-4 in `../decisions.md`.

## Task

1. Red: write the tests below.
2. `parseSepAttrs` keeps the C's order and its one variable `xf`:

   ```ts
   let xf = lateDouble(g.attrs.get('nodesep'), DEFAULT_NODESEP, MIN_NODESEP);
   g.info.nodesep = croundInt(xf * POINTS_PER_INCH);
   const p = g.attrs.get('ranksep');
   // p missing: DEFAULT_RANKSEP. A number: it. No number: DEFAULT_RANKSEP, but a blank
   // value is EOF to sscanf, not 0, so xf keeps the nodesep value.
   // Then, in both the number and the EOF case, the MIN_RANKSEP floor with `<`
   // (a NaN passes it), and `equally`.
   g.info.ranksep = croundInt(xf * POINTS_PER_INCH);
   ```
3. Replace the doc paragraph that says `ranksep` has no evidence. Name `c94f12412` and
   `c4a5c85f3`, and say that the NaN case is the arm64 cast.
4. `edgelabelRanks`: AD-4, with a comment on the wrap.
5. `points` stays for `parseSizePoints`; drop the `d2i` import.

## Acceptance criteria

- Given `ranksep=40000000`, `inf` or `1e300`, when `graphInit` runs, then
  `g.info.ranksep` is 2147483647; given 29826161 it is 2147483592.
- Given `ranksep=""` or blanks, then `ranksep` is `nodesep`'s points: 18 by default, 144
  with `nodesep=2`. Given `abc`, then 36 whatever `nodesep` is.
- Given `nan`, then 0; `-3`, then 1; `0x1`, then 72; `1.5 equally`, then 108 and
  `exact_ranksep` is true.
- Given `nodesep=nan`, then `g.info.nodesep` is 0.
- Given an edge label and `ranksep` 2147483647, when `edgelabelRanks` runs, then
  `ranksep` is -1073741824; given 36 it is 18 and given 0 it is 0.

## Quality bar

Red tests first. `npm run typecheck`; `npx vitest run src/common src/layout/dot` green. No
other existing test may turn red (none did on the prototype).

## Observability

N/A: no new observable operations.

## Rollback

Reversible: revert the commit.
