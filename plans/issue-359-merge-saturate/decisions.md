<!-- SPDX-License-Identifier: EPL-2.0 -->

# Decisions: issue #359

## Auto-confirmed (unattended)

Planned without a reviewer on 2026-12-14. Each decision took the recommendation.

### AD-1: use the ported `saddSaturate`

`basicMerge` sums with `saddSaturate` from `src/util/overflow.ts`, which `ns-subtree.ts`
already uses.

Rejected: `Math.min(INT_MAX, a + b)` inline. It is a second copy of a ported helper and
drops the `INT_MIN` branch.

### AD-2: port both functions whole

The port differs from `basic_merge` and `merge_oneway` in four more places. All are in the
functions this issue names, so they are fixed here (queue rules: a defect in the ported
function is part of the mission).

| # | C (`fastgr.c`) | Port on the base |
|---|---|---|
| 1 | `ED_minlen` is raised on `rep` only, before the loop | raised on every edge of the `to_virt` chain |
| 2 | `ED_count(rep) += ED_count(e)` | `+ 1` |
| 3 | `rep == ED_to_virt(e)` or `e == ED_to_virt(rep)`: warn `merge_oneway glitch`, return | no warning; in the second case `basicMerge` loops forever |
| 4 | `assert(ED_to_virt(e) == NULL)`, compiled out in the release oracle, then overwrite | silent return |

`mergeWeightsInto` has no C counterpart and no caller but `basicMerge`: fold it in
(CLAUDE.md, "keep function boundaries"). Keep the `??` defaults as they are: `rep` weight 0,
`e` weight 1, `minlen` 1, `count` 1, `xpenalty` 0.

No corpus input that finished reaches 1, 3 or 4. Ten inputs reach 2, and their svg does not
change: `map_path` (`cluster-path.ts`) adds or subtracts 1 and tests `count > 1`.

Rejected: changing only the sum. It leaves known differences in a 10-line function, and a
possible endless loop.

### AD-3: the other `ED_weight` sums stay

The issue asks to check them. 16.1.3 changed only `basic_merge`. The rest are plain `int`
arithmetic in C, where overflow is undefined; the release oracle wraps:

| C | Port | Native on overflow |
|---|---|---|
| `class2.c:133` `merge_chain` | `classify.ts:mergeChainStep` | a negative sum: SIGSEGV; a sum that wraps back to positive: draws |
| `dotinit.c:71` `*= 100` | `init.ts:applyGroupPenalty` | the same two cases |
| `rank.c:734` `merge` | `rank-dot2.ts:xgMerge` | the same two cases (`newrank`) |
| `class1.c:56` `CL_BACK * w` | `classify.ts:140` | SIGSEGV on the one probe |
| `position.c:377` `+= 128` | `position-cluster.ts:120` | not probed: the edge joins `ln` and `rn`, and its weight comes from the layout, not from an attribute |
| `mincross.c:1715` `*= t` | `classify.ts:applyVirtualWeight` | checked in C, and ported |

Leave the port's sums as doubles. It then throws the structured "sum past the 32-bit
integer limit" error on every probe of these sums. Do **not** saturate them: C does not.

Rejected: wrapping with `| 0`. A prototype equals native on the 5 probes where the sum
wraps back to positive, but it draws a layout from a negative weight on 4 probes where
native crashes, and the port reports those today. Matching an undefined result is not worth
losing that error without the maintainer's word, so T2 files it as a follow-up.

### AD-4: `late_int` is a follow-up

`weight=3000000000` is 1 in C: `late_int` returns the default when `rv > INT_MAX`
(`lib/common/utils.c:late_int`). The port's `lateInt` (`src/common/nodeinit.ts:63`) keeps
the value, so the port throws where native draws. Layout files of several engines call it,
for many attributes. T2 files it.

Rejected: fixing it here. It is another C file, and its reach is every engine.

## Planning evidence

Prototype: AD-1 and AD-2 in a copy of `4c53013a`, against carried 16.1.3.

- `harness/probes.txt` (14): the base throws on 8 and equals native on 6; the prototype
  equals native on 14.
- `harness/native-fails.txt` (14): native exits 1 or crashes; base and prototype throw on
  all. On 5 of them the message names another node: the rank phase now passes, and a later
  phase meets the overflow.
- `harness/rows.txt` (10, the inputs where `count` differs): native, base and prototype equal.
- Reach: all 1021 corpus inputs, `dot` svg, base and prototype. 0 different; 22 capped at
  60 s with the load average above 200 (`harness/capped.txt`), so they are **not** evidence
  yet. 169 inputs call `merge_oneway`: `harness/reach.txt` has 168, and `2471` is in the
  capped list. Only `2750` passes `INT_MAX`.
- The prototype against `src/layout/dot`, `src/common` and `src/*.test.ts`: the only red
  tests were the six that T1 lists.

## Operational readiness

- **Observability:** N/A, a library with no service; the gates are the signal.
- **Rollback:** Reversible: revert the squashed commit.
- **Scale:** the same number of operations.
- **Failure modes:** a wrong merged weight shifts a `dot` layout; the corpus survey finds it.
- **Compatibility:** no API change. Some inputs that threw now draw.

## Baseline

At `4c53013a`, 2026-12-14: typecheck exit 0, `npm test` exit 0. There is no lint script.
