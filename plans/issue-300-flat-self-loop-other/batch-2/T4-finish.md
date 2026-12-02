# T4: final gates, record, squash

## Task

1. Gates 1-4 from the README on the head, in order; record each in
   [../decision-journal.md](../decision-journal.md). Gate 3: if `gates.sh`
   reports a changed golden, the changed output must equal native 16.1.2
   carried (a golden on a labeled rank-0 self-loop with a cluster could move);
   otherwise stop 4.
2. Add one row to `plans/decision-journal.md` with the diagnosis artifact:
   mechanism (missing `aghead != agtail` in the `ND_other` scan), origin
   `src/layout/dot/flat.ts:rankHasNonAdjacentLabel`, causal chain (empty
   abomination rank → `flatEdges` re-runs `setYcoords` → the
   `exact_ranksep` pass reads the empty rank's leader → throw at
   `position-ycoords.ts:142`), and ruled out (planning: scratch filter alone
   makes `2870_3` equal native; nothing else changes in the reach set).
3. Write `.agent-notes/issue-300.md` only for something novel; otherwise say so
   in the journal row.
4. Fill a "Summary" section at the end of the plan README and tick the batch
   boxes, then squash per README "Branch and commits".
5. Comment on #300: the result, survey table link, the T1 step 5 finding, and
   smoke-list suggestions (`2870_3`). Do not close it (the branch merge does).

## Write-set

`plans/decision-journal.md`; this plan's `decision-journal.md` and `README.md`
(summary and checkboxes only); `.agent-notes/issue-300.md`.

## Acceptance criteria

- Given the head, when gates 1-4 run, then each exits 0 (gate 3: 5/5).
- Given the squash, when `git log --oneline <base>..` runs, then it shows one
  commit with footer `Refs: #300`, and tag `issue-300/pre-squash` exists.

**Observability:** N/A — no new observable operations.
**Rollback:** Reversible (`git reset --soft` is local; the tag keeps history).
