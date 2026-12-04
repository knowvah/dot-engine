# T5: final gates, record, squash

## Task

1. Run gates 1-4 from the README on the head, in order, and record each in
   [../decision-journal.md](../decision-journal.md). Gate 3: a changed golden
   must equal native carried 16.1.2; otherwise it is stop 4.
2. Add one row to `plans/decision-journal.md` with the diagnosis artifact:
   - **Mechanism:** `reallyRoute` indexed `inps[-1]` when `findMaxDev` found
     no interior point (a two-point leaf whose first `splineFits` pass
     returned 0), where C 16.1.2 returns -1. `run` dropped the failure.
   - **Origin:** `src/pathplan/route.ts:299` (base `29eaef01`); C
     `lib/pathplan/route.c:142` (`fbd49b34f`).
   - **Causal chain:** -1 → `inps[-1]` undefined → `ptSub` TypeError →
     `INTERNAL_ERROR`, where C prints `Proutespline failed` and loses the edge.
   - **Ruled out:** T1's instrumented native trace (same failing leaf), and
     the allocation-only -1 paths (AD-2).
   - The AD-3 caller verdicts, the AD-4 catch count, and the tests changed
     from the straight fallback to C's behaviour (T2).
3. Write `.agent-notes/issue-302.md` only for something novel; otherwise say
   so in the journal row.
4. Fill a "Summary" section at the end of the plan README, tick the batch
   boxes, then squash per README "Branch and commits".
5. Comment on #302 with the result, the survey table link, and the `2746`
   stderr before and after. Do not close it; the branch merge does.
   Suggest `2746` for `.claude/queue-smoke-ids.txt` in the report (this session
   cannot write it).

## Write-set

`plans/decision-journal.md`; this plan's `decision-journal.md` and `README.md`
(summary and checkboxes only); `.agent-notes/issue-302.md`.

## Acceptance criteria

- Given the head, when gates 1-4 run, then each exits 0 (gate 3: 5/5).
- Given the squash, when `git log --oneline <base>..` runs, then it shows one
  commit with footer `Refs: #302`, and tag `issue-302/pre-squash` exists.

**Observability:** N/A — no new observable operations.
**Rollback:** Reversible (`git reset --soft` is local; the tag keeps history).
