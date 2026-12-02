# T5: final gates, record, squash

## Task

1. Run gates 1-4 from the README on the head, in order, and record each in
   [../decision-journal.md](../decision-journal.md). Gate 3: if `gates.sh`
   reports a changed golden, the changed output must equal native 16.1.2
   carried; otherwise it is stop 4.
2. Add one row to `plans/decision-journal.md` with the diagnosis artifact:
   - **Mechanism:** `concSlope` lacked 16.1.2's empty-list fallbacks, and
     `endSeg` tested the merge on `portEdge.head`, not C's `aghead(e)`.
   - **Origin:** `src/common/splines-path-shared.ts:concSlope` and
     `src/layout/dot/edge-route-chain.ts:endSeg`.
   - **Causal chain:** the hackflag last segment ends at a merge vnode; C hands
     `conc_slope` the real head (no out edges) and falls back; the port tested
     the real head, skipped the call, and left the slope unconstrained.
   - **Ruled out:** planning's lldb trace (4 native calls against 3 in the
     port) and the scratch candidate (native's values exactly).
   - T2's answer to the open question.
3. Write `.agent-notes/issue-301.md` only for something novel; otherwise say so
   in the journal row. Candidate: the lldb return-value technique on a build
   with no debug info.
4. Fill a "Summary" section at the end of the plan README and tick the batch
   boxes, then squash per README "Branch and commits".
5. Comment on #301 with the result, the survey table link, T2's
   open-question answer, and the smoke-list suggestion (`2764_1`). Do not
   close it; the branch merge does.

## Write-set

`plans/decision-journal.md`; this plan's `decision-journal.md` and `README.md`
(summary and checkboxes only); `.agent-notes/issue-301.md`.

## Acceptance criteria

- Given the head, when gates 1-4 run, then each exits 0 (gate 3: 5/5).
- Given the squash, when `git log --oneline <base>..` runs, then it shows one
  commit with footer `Refs: #301`, and tag `issue-301/pre-squash` exists.

**Observability:** N/A — no new observable operations.
**Rollback:** Reversible (`git reset --soft` is local; the tag keeps history).
