<!-- SPDX-License-Identifier: EPL-2.0 -->

# T2: repair the tests that used a broken layout

**Agent:** inline. **Depends on:** T1.
**Commit:** `test(T2): move layout-abort tests off fixed graphs`

## Context

Six test files pin what a graph did while a node was in both a cluster and a rank set.
Two kinds: the file tests the graph itself (pin the new native output), or the file uses
it only to reach a stopped layout (use the new trigger,
[AD-3](../decisions.md#ad-3-a-new-trigger-for-the-layout-abort-tests)).

## Write-set

| File | Change |
|---|---|
| `src/gvc/node-in-box-pad.test.ts` | read the `abort-*` inputs and refs from this mission's `harness/abort/`; header comment: new trigger, 16.1.1 refs, why |
| `src/common/edge-in-box.test.ts` | replace the 1581 case with `harness/abort/edge-label-only.gv` (two labelled self-loops, no spline, label at the origin); its comment and the header |
| `src/layout/dot/conc.test.ts` | 2825 now lays out: no message on stderr, edges and `P`'s cluster boxes present, `-Tplain` equal to the carried oracle. Drop the three failure cases |
| `src/layout/dot/empty-rank-2759.test.ts` | new `-Tplain` refs from the carried oracle, no warning; header: what these inputs test now |
| `src/layout/dot/newrank.test.ts` | `REPRO_PLAIN` renders: pin its node centres to the carried oracle's; replace the comment about the native crash |
| `src/common/shape-diagnostics.test.ts` | `dot-c225-anon-rankset` leaves `PROBES`, which compares with 16.1.2. Pin its stderr as empty (native 16.1.3 carried) |
| `src/layout/dot/cluster.test.ts` | the warning's text by a direct call of `markClusterNode`: a named graph, and an anonymous one (`%` and its number, #225) |
| `src/layout/dot/index.ts:273`, `src/gvc/device.ts:444`, `src/layout/dot/cluster.ts:259` | comments only: 2825 is no longer an example of the stop or the deletion; name the aux-edge error instead where it fits |

## Read-set

- `harness/abort/` and `regen.sh`; `src/layout/dot/rank.ts`
- `src/layout/dot/conc.branch.test.ts:897-945,1107-1140`: already covers the messages and
  return codes of `rebuild_vlists` and `dot_concentrate`, so dropping the 2825 cases loses
  nothing there
- `src/layout/dot/aux-edge-too-long-2781.test.ts`, `pack-components.aux-fail.test.ts`:
  already cover that a failed `dot_position` skips the rest of the pipeline

## Steps

1. Check with the read-set that each dropped 2825 case is covered elsewhere. If the
   degenerate cluster boxes (`0,0 0,0 ...`) are not, assert them on `abort-near`.
2. Edit the tests. Regenerate no reference under `plans/issue-141-*` or
   `plans/post-16-1-followups-11`: they record what native 16.1.0 and 16.1.1 did.
3. Check that the refs still discriminate: with `defaultPad` of svg set to 0 for a
   moment, `abort-near` must fail. Undo it.

## Acceptance criteria

- Given the five `abort-*` inputs, when rendered in svg, cmapx, xdot and json, then node G
  is drawn in exactly the formats native draws it in, and the outputs equal native by the
  comparisons the file already uses.
- Given `edge-label-only.gv`, when rendered as svg, then the two empty edge groups equal
  native's.
- Given 2825, 2759, 2759_1 and `REPRO_PLAIN`, when laid out, then the output equals the
  carried oracle and nothing is printed.
- Given a node that `markClusterNode` finds in a rank set, when the graph is anonymous,
  then the warning names it as `agnameof` does.

## Observability

N/A: no new observable operations.

## Rollback

Reversible: revert the commit.

## Quality bar

Gates 1 and 2 green, except the roster tests that T3 changes, if any are red.
