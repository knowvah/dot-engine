# T5: final gates, record, squash

## Task

1. Run gates 1-4 from the README on the head, in order, and record each in
   [../decision-journal.md](../decision-journal.md). Gate 3: a changed golden
   must equal native carried 16.1.2. Otherwise it is stop 4. None is expected, but planning
   ran only `npm test` on its scratch head, not `gates.sh`.
2. Add one row to `plans/decision-journal.md` with the diagnosis artifact:
   - **Mechanism:** the port's `mapc` mapped an endpoint to a cluster only
     when its name started with the lowercase `cluster`. 16.1.2 looks the name
     up and keeps any cluster for which `is_a_cluster` holds, so a
     `cluster=true` or case-variant cluster named as an endpoint stayed an
     ordinary node in the port.
   - **Origin:** `src/layout/fdp/cluster-edges.ts:41` (base `fa414155`); C
     `lib/common/utils.c:767-773` (`51fe00a1a`).
   - **Causal chain:** `mapc(domestic_cats)` null → `checkCompound` proxies the
     tail only → the node `domestic_cats` survives → extra node in plain and
     json, and a different fdp layout on `2717`.
   - **Ruled out:** #224's same-name case (base == head on `2841`); other
     engines (`processClusterEdges` is fdp-only); a stale cluster map (fdp's
     `mkClusters` already used `isACluster`); the probe controls.
   - AD-1's import-cycle evidence, and `2717`'s native nondeterminism (draw
     counts).
3. Write `.agent-notes/issue-303.md`: the `cluster-edges.ts` →
   `dot/rank.ts` import cycle (symptom `PenType` undefined at load); the six
   local `mapbool` copies; native `2717`'s two layouts.
4. Comment on #255: 16.1.2's `mapc` now sends `cluster=true` and case-variant
   clusters into `checkCompound`'s silent early returns too (AD-5). One line,
   with a probe.
5. Fill a "Summary" section at the end of the plan README, tick the batch
   boxes, then squash per README "Branch and commits".
6. Comment on #303 with the result, the survey link, and `2717`'s verdicts
   before and after. Do not close it; the branch merge does.

## Write-set

`plans/decision-journal.md`; this plan's `decision-journal.md` and `README.md`
(summary and checkboxes only); `.agent-notes/issue-303.md`; issue comments on
#255 and #303.

## Acceptance criteria

- Given the head, when gates 1-4 run, then each exits 0 (gate 3: 5/5).
- Given the squash, when `git log --oneline <base>..` runs, then it shows one
  commit with footer `Refs: #303`, and tag `issue-303/pre-squash` exists.

**Observability:** N/A. **Rollback:** reversible (`git reset --soft` is
local; the tag keeps the history).
