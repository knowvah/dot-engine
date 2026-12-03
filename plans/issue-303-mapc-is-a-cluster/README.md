# Mission: issue #303: fdp's `mapc` decides cluster-ness with `is_a_cluster`

## Objective

Graphviz 16.1.2 `51fe00a1a` (upstream #2717, #2187) changes
`lib/common/utils.c:mapc` (carried 16.1.2 `:767-773`). It used to map an edge
endpoint to a cluster only when the node's name started with the lowercase
`cluster`. Now it looks the name up in the cluster map first, and returns the
cluster when `is_a_cluster(g)` holds (the root, a case-insensitive `cluster`
prefix, or `cluster=true`). The port's `mapc`
(`src/layout/fdp/cluster-edges.ts:39-43` at base `fa414155`) still tests the
prefix. On `tests/2717.dot` the port keeps a node `domestic_cats` that native
replaces with the `cluster=true` subgraph's cluster node. `2717` diverges on
the fdp xdot, json and plain walks.

Done means:

1. `isACluster` and `mapbool` live in `src/common/` (C's `lib/common/utils.c`)
   so fdp's `cluster-edges.ts` can import them without an ESM cycle.
   `dot/rank.ts` re-exports both, and behaviour does not change (T1).
2. `mapc` is 16.1.2's, and six probe tests equal native's `-Tplain` (T2).
3. The smoke bytediff changes only `2717` on fdp, and every changed output
   equals a native draw. The targeted survey shows no regression, and the head
   reach set is `{2717}` (T3).
4. `docs/known-divergences.md` no longer lists #303 as open work (T4).
5. Gates green, one squashed commit `Refs: #303` (T5).

**Measured at planning** on base `fa414155`
([harness/planning.md](harness/planning.md)). With the AD-1 change as a scratch
edit (reverted), `2717`'s xdot was byte-equal to native's majority draw, and
plain and json were equal too. `npm test` passed unchanged (637 files, 16395).
`2841` (#224) stayed byte-identical. **Native `2717` is nondeterministic**:
there are two layouts, at about 3:1 across formats. The port gives the
majority one. A static reach scan over 994 applicable ids found `2717` only.

**Out of scope:**

- #255 (`checkCompound`'s five declined-edge warnings; tracked under #318): AD-5.
- #224 (2841's node and cluster of the same name): unaffected by this change, AD-4.
- The other audit children of #332 (#210, #211, #212). This issue stays a
  child of #332, and the audit ticket gets a comment.
- Removing the other local `mapbool` copies (`src/common/poly-sizing.ts`,
  `nodeinit.ts`, `edge-label-init.ts`, `src/layout/fdp/normalize.ts`,
  `sfdp/init.ts`, `neato/fdp-adjust.ts`). Note them in `.agent-notes/`.
- Registries, dashboards and `PARITY-*.md` (the maintainer's pre-merge survey).
- `docs-site/*` (#311).
- The smoke list in the main checkout (read-only).

## Startup (every session and after every compaction)

1. Read `~/.claude/docs/reference/autonomous-execution.md` in full.
2. Follow the queue rules injected into the session. Where they disagree with
   this brief, they win.
3. Read this README, [decisions.md](decisions.md),
   [decision-journal.md](decision-journal.md), then the current batch overview.
   Check finished work with `git log --oneline <base>..`.

## Branch and commits

- Branch `chore/issue-queue`, already checked out in the queue worktree. Create
  no branch, and never merge `main` into it.
- **Base sha:** `fa414155` (the tip at planning). If the tip has moved, use the
  tip at execution start as the base and journal it. Re-run
  [harness/reach-scan.mts](harness/reach-scan.mts) on the new base if `src/`
  changed under `src/layout/fdp/` or `src/common/clust-map.ts`.
- Per-task commits while working: first `docs(mission): add issue-303 brief`
  (this directory), then the per-task commits named in the batch overviews.
  Commit with `git -c commit.gpgsign=false commit -F <msgfile>`.
- **Finish (T5's last step):** `git tag issue-303/pre-squash`, then
  `git reset --soft <base>`, then one commit:

  ```
  fix(fdp): decide mapc cluster-ness with is_a_cluster as 16.1.2 does

  <two to four lines: 51fe00a1a's mapc looks the name up first and keeps
  it when is_a_cluster holds; isACluster and mapbool move to common to
  avoid an import cycle; 2717 now replaces domestic_cats as native does>

  Refs: #303
  ```

  Lines ≤ 80, subject ≤ 72, lowercase, no period, no attribution lines. Never
  push, rebase, sign, open a PR, or use `git stash`.

## Quality gates (in order; record each in the journal)

| # | Gate | Command | Pass |
|---|---|---|---|
| 1 | Types | `npm run typecheck` | exit 0 |
| 2 | Unit | `npm test` | exit 0 |
| 3 | Goldens | `bash test/golden/gates.sh` | 5/5 PASS (Gate 4 is a line ratchet) |
| 4 | Corpus + docs | `npx vitest run test/corpus test/docs` | exit 0 |
| 5 | Smoke bytediff | [T3](batch-2/T3-survey.md) step 1 | only `2717` fdp changes; each equals a native draw |
| 6 | Targeted survey | [T3](batch-2/T3-survey.md) steps 2-4 | no regression; reach = `{2717}` |

Oracle (ADR-0004): `~/git/sseely/graphviz-carried-1612/build/cmd/dot/dot` with
`GVBINDIR=/tmp/ghl1612-carried-all` (fdp), per `test/corpus/oracle-paths.mjs`.
Run `oraclePreflight` (`test/corpus/oracle-env.ts`) before trusting native
output. A missing `config8` is fixed with `GVBINDIR=<dir> <dot> -c`. Both dirs
had it at planning. Check `uptime` before survey renders; above 12, wait.

Baseline at planning: typecheck 0; `npm test` 637 files, 16395 passed;
`gates.sh` 5/5. No `lint` script exists.

## Stop conditions

1. A file outside the task write-sets must change (other than issue comments,
   new issues, and the queue rules' journal and notes). Journal why and stop.
2. The same gate check fails twice in a row after fix attempts. Diagnose it to a
   stated mechanism, journal it, and stop.
3. Native disagrees with planning: a probe's native `-Tplain` differs from
   [harness/probes/](harness/probes/), or the head's `2717` output equals no
   native draw out of 20 in some format. Diagnose to a mechanism (port vs C
   `file:line`) and stop if the fix lies outside T1/T2's write-sets.
4. Gate 3, 5 or 6 shows an output that equalled native on base and differs on
   head, a changed output other than `2717` on fdp, or a changed output that
   equals no native draw (queue-rule exceptions aside).
5. The head reach set ([harness/reach-scan.mts](harness/reach-scan.mts)) is not
   `{2717}`, or the guard set is not `{graphs-b145, graphs-fdp}`, without a base
   change that explains it.
6. An architecture decision in [decisions.md](decisions.md) turns out wrong.
   For example, T1's move still leaves an import cycle, and the only
   cycle-free home lies outside the write-set.

## Push-forward (decide alone, journal it)

- Test names and layout. Whether T2's tests use `render(..., 'plain')` lines
  or `fdpInitGraph` structure, or both (both is the default).
- Where in `clust-map.ts` `isACluster` sits, and its docblock wording.
- If `clust-map.ts` cannot hold `isACluster` without a cycle, a new leaf
  `src/common/is-a-cluster.ts` (in the write-set as an alternative).
- Docs wording in T4.
- Whether to probe the anonymous-name edge (AD-2 note). If the port and native
  differ there, comment on #321 per the queue rules; it does not block.

## Index

| Doc | What |
|---|---|
| [decisions.md](decisions.md) | AD-1..AD-6, file table, rollback, readiness |
| [batch-1/overview.md](batch-1/overview.md) | T1, T2 |
| [batch-1/T1-common-is-a-cluster.md](batch-1/T1-common-is-a-cluster.md) | move `isACluster`, `mapbool` to common |
| [batch-1/T2-mapc.md](batch-1/T2-mapc.md) | `mapc` as 16.1.2, probe tests |
| [batch-2/overview.md](batch-2/overview.md) | T3, T4, T5 |
| [batch-2/T3-survey.md](batch-2/T3-survey.md) | gate 5 smoke bytediff, gate 6 reach scan and survey |
| [batch-2/T4-docs.md](batch-2/T4-docs.md) | `docs/known-divergences.md`, #311, #332 comments |
| [batch-2/T5-finish.md](batch-2/T5-finish.md) | gates, journals, squash, #303 comment |
| [harness/planning.md](harness/planning.md) | baseline, scratch candidates, native draws, probes, reach |
| [harness/probes/](harness/probes/) | six probes with native `-Tplain`/`-Tdot` |
| [harness/native-2717/](harness/native-2717/) | native `2717` draws (both layouts) |
| [harness/reach-scan.mts](harness/reach-scan.mts) | static reach scan |
| [diagrams/component-map.md](diagrams/component-map.md) | touched modules and the import cycle |
| [diagrams/data-flow.md](diagrams/data-flow.md) | `2717`'s edge, before and after |
| [decision-journal.md](decision-journal.md) | the mission journal |

| Batch | Status |
|---|---|
| 1: T1, T2 | [x] |
| 2: T3, T4, T5 | [x] |

## Session end

- Add one row to `plans/decision-journal.md` (the project journal).
- Write `.agent-notes/issue-303.md` (the `mapbool` copies, the import cycle,
  and `2717`'s native nondeterminism are novel).
- Comment on #303 with the result. Do not close it.
- The final message ends with the driver's status line.

## Summary

- **Tasks:** 5 of 5 done (T1-T5). Base `fa414155`, unchanged at start.
- **Result:** `mapc` is 16.1.2's (`isACluster` after the lookup). `isACluster`
  is in `src/common/clust-map.ts`, `mapbool` in `src/common/map-bool.ts`, both
  re-exported from `dot/rank.ts`; no import cycle, so no `is-a-cluster.ts`.
- **Gates:** typecheck 0; `npm test` 637 files / 16428; `gates.sh` 5/5;
  corpus+docs 2896; smoke bytediff 1960 jobs, only `2717|fdp|{svg,xdot,json,plain}`
  changed, each equal to native's majority layout; reach `{2717}`, guard
  `{graphs-b145, graphs-fdp}`; survey in [harness/survey.md](harness/survey.md).
- **Decisions:** 4 judgment calls journalled (both-ends proxy names follow C's
  `*idx++`; anonymous-name probe skipped; non-2717 survey rows use base == head;
  #224 comment instead of a new issue). None flagged for review.
- **Follow-ups:** #255 (checkCompound warnings, now also reachable via
  `cluster=true`); #224 (comment with a second repro); #311 (23 locales); six
  local `mapbool`/`mapBool` copies (`.agent-notes/issue-303.md`).
