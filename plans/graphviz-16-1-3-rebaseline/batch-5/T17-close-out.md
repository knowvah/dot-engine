# T17 — close-out (`chore(T17)`), then the planned stop

## Steps
1. Port unchanged: rebuild the head bundle from a clean export; sha256 equals `e08b9daf`'s (stop 3 otherwise);
   `git diff e08b9daf HEAD -- src` is empty.
2. Full gates on head: typecheck, `npm test`, goldens 5/5, corpus + docs, `docs:i18n-status`, `npm run coverage`.
   Record counts. (`npm run codeql:gate` is the user's, before the PR.)
3. Issues (do not close any; the branch is unmerged), each as "Measured against the 16.1.3 carried oracle in
   #356: …" from `classification/*.md`:
   - #358–#362, #365 and any new `upstream-16.1.3` issue: the ids and formats each now explains;
   - #357: the 7 inputs are in the manifest as `pending-input` (AD-1); admitting them is removing their
     `MANUAL_QUARANTINE` lines;
   - #266: the carried fix is now upstream's merged `e0c59b69a` (AD-2);
   - #356 and #363: the summary.
4. Journal: per-task rows complete; a mission-summary row in both journals; README batches ticked and a
   "Mission summary" section (counts per registry before → after, oracle-error 46 → N, groups per issue).
5. Commit `chore(T17): close out the graphviz 16.1.3 re-baseline`.

## Planned stop — hand the user
- Re-sign: `! cd ~/git/knowvah/dot-engine-1613 && git rebase --force-rebase -S origin/main` (squashing as the
  user prefers), `npm run codeql:gate`, then push and a PR (merge commit), title
  `chore: move the oracle to graphviz 16.1.3 (#356)`.
- After merge (AD-9), in the main checkout's local `.claude/`: `settings.json` dot permissions → the 16.1.3
  carried and pristine binaries (keep the 16.1.2 lines for bisecting); `queue-policy.md` oracle rule → the
  16.1.3 carried build and dirs; `mission-driver.sh` needs nothing. Fast-forward `chore/issue-queue` to the
  merge. Then #357–#362 and #365 can drop "Blocked by #356" and go `queue:ready`.

## Acceptance criteria
- Given step 1, then the hashes are equal and `src/` has no diff.
- Given every T13 group, then its issue carries a comment with its ids.
- Given the README, then every batch is ticked and the summary states before → after counts per registry.

## Observability / rollback
N/A. Reversible.
