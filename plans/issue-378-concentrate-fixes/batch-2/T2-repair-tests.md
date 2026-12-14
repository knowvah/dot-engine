<!-- SPDX-License-Identifier: EPL-2.0 -->

# T2: repair the tests built on 2764 and 2765

**Agent:** inline. **Depends on:** T1.
**Commit:** `test(T2): move the dead-end tests off 2764 and 2765`

## Context

Three files use 2764 and 2765 in two ways: as native references, which the fixes change, and as the
only inputs that reach two guards: `make_regular_edge`'s close at a vnode with no out edge (#161)
and `conc_slope`'s fallback for an empty list (#301). On the fixed code no known input reaches
either guard, so the guards stay and their tests build the state by hand
([AD-4](../decisions.md#ad-4-the-dead-end-and-empty-list-guards-stay-their-tests-cut-the-chain-by-hand)).

## Write-set

| File | Red tests | Change |
|---|---|---|
| `src/layout/dot/no-out-edge-2765.test.ts` | 2 | new `-Tplain` references from the carried 16.1.3; header: the orphan is gone since graphviz!5212 |
| `src/layout/dot/conc-slope-2764.test.ts` | 7 | references, positions, slopes and the `closeDeadEnd` case, as below |
| `src/layout/dot/edge-route-chain.dead-end.test.ts` | 4 | the 2765 block (3) and the back-edge block (1), as below |

## Read-set

- `src/layout/dot/edge-route-chain.ts:55-115`, `:225-300`, `:395-450`
- `src/common/splines-path-shared.test.ts:93-180` (the unit tests of both `conc_slope` fallbacks)
- `.agent-notes/issue-161.md`, `.agent-notes/issue-301.md`

## Steps

1. **`no-out-edge-2765.test.ts`:** new references and header. Both `:Target` edges no longer print a
   bare ` solid black`: the first is drawn, the second is `IGNORED`.
2. **`conc-slope-2764.test.ts`:**
   - `NATIVE_*_PLAIN`, `NATIVE_SHAPE` and `NATIVE_EDGE_POS` from the carried 16.1.3.
   - `NATIVE_CONC_SLOPES`: native now makes three calls on each input, all on the merge vnode, each
     returning `-1.2256343628802466`; the port makes the same three, bit-equal, in the order end,
     end, start. Re-capture with the probe named in the file header, changing `GVBINDIR` and the
     binary to the carried 16.1.3 (it ran unchanged at planning; `RET_OFFSET` still fits).
   - The `cnt_out == 0` fallback is no longer reached by these inputs. Say so in the header and
     point to the unit tests in `splines-path-shared.test.ts`, which cover it.
   - The `closeDeadEnd (2765)` case: 2765 has no dead end now. Use the hand-cut chain of step 3,
     and keep the assertion that no merge slope is asked for.
3. **`edge-route-chain.dead-end.test.ts`:**
   - Replace the corpus 2765 block. First pin the new state: after position no `to_virt` chain of
     2765 ends at an orphan. Then cover the guard on a chain cut by hand after position, the way the
     file's last block does (`u2.info.out!.size = 0`): `routeMultiRankEdgeFaithful` returns
     `'lost'`, the vnode at the cut is resized, and the edge keeps no spline.
   - The same for the back edge: cut the chain of a back edge, expect it lost. `SRC_BACK` can stay
     as a plain reference with new native output, or go if it covers nothing else.
   - The `recover_slack` unit tests and the entry-run block do not change.

## Acceptance criteria

- Given the three files, when run, then all pass and each native reference names the build and date
  it was captured from.
- Given a mutation that removes the dead-end test in `chainEndsAt` (forward) or in the back-edge
  guard (`edge-route-chain.ts:446`), when the dead-end file runs, then a test fails. Try both,
  record it in the journal, and restore the file.
- Given `npm test`, when run, then it exits 0.

## Observability

N/A.

## Rollback

Reversible: revert the commit.

## Quality bar

Gates 1 and 2 green. No `src/` file other than the three tests changes.
