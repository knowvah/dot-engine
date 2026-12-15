<!-- SPDX-License-Identifier: EPL-2.0 -->

# T2: docs and follow-ups

**Agent:** inline. **Depends on:** T1.
**Commit:** `docs: record the saturated merge weights`

## Write-set

| File | Change |
|---|---|
| `docs/known-divergences.md` | the 16.1.3 table row that names #359 (line 1590) |
| `plans/issue-359-merge-saturate/decision-journal.md` | the links of steps 2 to 4 |

## Task

1. In that row, say that #359 is ported, in the form the row uses for #361. Leave the text
   on #360, #361 and #365 unchanged.
2. File what planning found. Search for a home first, as the queue rules say. The probes are
   in `harness/known-other.txt` and `harness/native-fails.txt`.

   | Defect | Where |
   |---|---|
   | `lib/dotgen/dotinit.c:dot_init_edge`: `ED_weight(e) *= 100` wraps (`group`) | checklist line on #333 |
   | `lib/dotgen/rank.c:merge`: `ED_weight(e) += weight` wraps (`newrank`) | checklist line on #333 |
   | `lib/dotgen/class2.c:merge_chain`: `ED_weight(rep) += ED_weight(e)` wraps | new issue, `follow-up`: both native outcomes, the choice of [AD-3](../decisions.md#ad-3-the-other-ed_weight-sums-stay), a link to the two lines on #333 |
   | `lib/common/utils.c:late_int`: a value above `INT_MAX` is the default ([AD-4](../decisions.md#ad-4-late_int-is-a-follow-up)) | new issue, `follow-up` |

   First line of each new issue: `C: lib/<dir>/<file>.c:<function>`.
3. Comment on #357: at 16.1.3 `2750.dot` exits 1 under `dot` with `overflow when computing
   edge weight sum`, and the port throws for the same cause.
4. Comment on #318: the `merge_oneway` site of its group `engines` is ported with #359.

## Acceptance criteria

- Given `docs/known-divergences.md`, when `npx vitest run test/docs` runs, then it is green.
- Given the mission journal, then it links every comment and issue of steps 2 to 4.

## Observability

N/A: no new observable operations.

## Rollback

Reversible: revert the commit. The issues stay valid without it.
