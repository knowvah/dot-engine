# T2 — carried patch: upstream's merged 2876 fix (`test(T2)`, orchestrator)

## Context
`test/corpus/oracle-patches/0001-common-canon-fix-copy-out-…patch` (the `output.c` variant of MR 5152) does not
apply to 16.1.3: its `tests/test_regression.py` hunk collides with 16.1.3's own `test_2876` (`xfail`). Upstream
merged a different fix, `e0c59b69a` (`lib/cgraph/write.c`: `agstrcanon` always writes the caller's buffer;
also `cgraph.3`, `doc/libgraph/Agraph.tex`, `tests/test_regression.py` removing the `xfail`, `CHANGELOG.md`).
AD-2, AD-3. Verified in planning: it cherry-picks cleanly onto 16.1.3.

## Steps
1. `git -C ~/git/sseely/graphviz cat-file -e e0c59b69a` (fetch `upstream` if missing; fetching is allowed,
   moving branches is not). `git -C ~/git/sseely/graphviz worktree add --detach $BASE/wt-patch 16.1.3`.
2. In `$BASE/wt-patch`: `git -c user.name=… cherry-pick -n e0c59b69a`, `git restore --staged --worktree
   CHANGELOG.md`, then `git -c commit.gpgsign=false commit -C e0c59b69a` (keeps author, message and date).
   Not clean → stop 5.
3. `git format-patch -1 -o <abs tmp dir>`; replace the old 0001 file in `test/corpus/oracle-patches/` with the
   new `0001-cgraph-agstrcanon-fix-always-return-the-caller-s-buffer.patch` (`git rm` the old one).
4. `manifest.json`: point `patch` at the new file; `status: "merged"`; keep `slug`, `forkBranch`,
   `upstreamMr: 5152`, `upstreamIssue: 2876`, `dotEngineIssue: 266`.
5. `oracle-patches/README.md`: the oracle is "graphviz `ORACLE_VERSION` plus these patches" (it still says
   16.1.1); add a **Merged upstream fix** recipe (detached worktree at the tag, cherry-pick the upstream commit
   without its CHANGELOG hunk, `format-patch`; no fork branch, fork policy 2026-12-02), naming `e0c59b69a` as
   the current case. `oracle-patches.test.ts`: header comment "16.1.1" → the live oracle version (comment only).
6. `git -C ~/git/sseely/graphviz worktree remove $BASE/wt-patch`.
7. `npx vitest run test/corpus/oracle-patches.test.ts` green.

## Write-set
`test/corpus/oracle-patches/{0001-*.patch,manifest.json,README.md}`, `test/corpus/oracle-patches.test.ts`
(header comment only).

## Acceptance criteria
- Given the new patch, when `git apply --check` runs on a clean 16.1.3 tree, then it applies; it touches no
  `CHANGELOG.md`.
- Given the manifest, then `oracle-patches.test.ts` passes with `status: "merged"`.
- Given `git -C ~/git/sseely/graphviz branch --list` before and after, then they are identical.

## Observability / rollback
N/A. Reversible (the old patch is in git history).
