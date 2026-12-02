# Mission: issue #204: ND_par keeps x-pass aux edges and slack nodes alive

## Objective

After `removeAuxEdges` (`src/layout/dot/position-aux.ts`), drop the two kinds
of reference that keep the x-coordinate pass's aux edges and slack nodes
reachable. C frees those objects at that point (`lib/dotgen/position.c:560-561`,
`:580-581`), so in C the pointers dangle. In the port they are live references.
Output must stay byte-identical. Type `fix`.

**What planning found (base `90033a69`, port only: no native run needed).**

| Reference | Today | C | Fix |
|---|---|---|---|
| `NodeInfo.par` (C `ND_par`) of every node in the root `nlist` | still the node's tree edge from the last x-pass `rank(g, 2, …)` | dangles after `free(e)` | [AD-1](decisions.md): clear it in `removeAuxEdgesNode` |
| a removed slack node's own `info.next` / `info.prev` | left pointing at its old neighbours; `Graph.info.ln`/`rn` keep two slack nodes per cluster, so the chain stays reachable | the node is freed | [AD-2](decisions.md): clear both in `removeSlackNodes` |

[harness/retained.mts](harness/retained.mts) lays out with dot, keeps the
graph alive, and counts what stays reachable:

| Input | Base: nodes with `par` | Base: linked `ln`/`rn` | Base: heap retained by layout | Prototype |
|---|---:|---:|---:|---|
| c100 (928 nodes) | 928 | 200 | 10.1 MB | 0, 0, 8.4 MB |
| c400 (8,020 nodes) | 8,020 | 800 | 57.5 MB | 0, 0, 42.9 MB |

Files: [harness/results-base.txt](harness/results-base.txt),
[harness/results-prototype.txt](harness/results-prototype.txt). The prototype
(two edited lines, then reverted) gave byte-identical dot SVG on c100 and
c400.

**Why no reader can see the change** (AD-1 evidence, read in the C at
planning). In C, `feasible_tree` sets `ND_subtree_set(n, 0)` (which writes
`ND_par`) for every node at the start of each `rank2` (`ns.c:669`), and
`dfs_range_init` writes `ND_par` for every tree node before any reader runs
(`ns.c:1252-1283`). The port keeps subtrees in a `Map` (`ns-subtree.ts:343`)
and does not write `par` in `feasibleTree`. But every port reader of `par`
(`ns-core.ts:100` `invalidatePath`, `ns.ts:235` `treeupdate`, `ns.ts:258`
`rerank`, `ns.ts:292` `nsUpdate`, `ns-range.ts:121-122` `xCutval`,
`ns-range.ts:230,258` `dfsRange`) runs after `initCutvalues` →
`dfsRangeInit`, which writes `par` for every node of the spanning tree. If
`feasibleTree` fails, the run returns first. Nothing outside `ns*.ts` reads
`par`, and no network simplex runs on the root after `dotPosition`. The
`ns-range.ts` frame stacks were ruled out: `popFrame` already nulls their
`Node`/`Edge` slots (`ns-range.ts:47-52`).

Done means: AD-1 and AD-2 in place with tests that fail on the base; on the
head `retained.mts` reports `nodesWithPar=0` and `linkedSlackNodes=0` on c100
and c400 and a lower `retainedByLayout`; position's own net growth on c400
measured and journalled (T2, item 3); the gates pass with gate 5 and gate 6
showing no changed job.

**Out of scope:**

- `Graph.info.ln` / `rn` themselves. They point at freed nodes in C too, and
  `makeLrvn` (`position-cluster.ts:62`) tests `if (g.info.ln) return`. Clearing
  them would change that test if it ever ran again. Each keeps only its own
  slack node once AD-2 holds.
- The peak heap and the A14 entry in `docs/known-divergences.md`. The peak is
  inside the x-pass, before `removeAuxEdges`. A14's table gives peak RSS, which
  this change does not move. No docs change.
- Any residual growth T2 finds that is not reached through `par` or a slack
  node's `next`/`prev`. Name its retainer and file it as the queue rules say.
  Do not fix it here.

## Startup (every session and after every compaction)

1. Read `~/.claude/docs/reference/autonomous-execution.md` in full.
2. Follow the queue rules injected into the session. Where they disagree with
   this brief, they win.
3. Read this README, [decisions.md](decisions.md),
   [decision-journal.md](decision-journal.md), then the current batch's
   overview. Check finished work with `git log --oneline 90033a69..`.

## Branch and commits

- Branch `chore/issue-queue`, checked out in the queue worktree. Create no
  branch, and never merge `main` into it.
- **Base sha:** `90033a690c8df1c810fd966fe61bd019e1c91a55`. If the tip moved,
  use the tip at execution start, re-run `results-base` from it into a new file
  `harness/results-base-exec.txt`, and journal it.
- Per-task commits while working: first `docs(mission): add issue-204 brief`
  (this directory), then `fix(T1): …`, then T2's journal commit. Commit with
  `git -c commit.gpgsign=false commit -F <msgfile>`.
- **Finish (T2):** `git tag issue-204/pre-squash`, `git reset --soft <base>`,
  then one commit:

  ```
  fix(dot): release x-pass aux edges and slack nodes after position

  <two to four lines: C frees the aux edges and slack nodes in
  remove_aux_edges and leaves ND_par and the slack nodes' links dangling;
  in the port those were live references that held about 1.9 KiB per node
  through splines and render. removeAuxEdges now clears them. No reader
  sees the change: dfs_range_init writes par before every read>

  Refs: #204
  ```

  Lines ≤ 80, subject ≤ 72, lowercase, no period, no attribution. Never push,
  rebase, sign, open a PR, or use `git stash`.

## Quality gates (in order; record each in the journal)

| # | Gate | Command | Pass |
|---|---|---|---|
| 1 | Types | `npm run typecheck` | exit 0 |
| 2 | Unit | `npm test` | exit 0 |
| 3 | Goldens | `bash test/golden/gates.sh` | 5/5 PASS |
| 4 | Corpus + docs | `npx vitest run test/corpus test/docs` | exit 0 |
| 5 | Smoke bytediff | [T2](batch-2/T2-verify-squash.md#gate-5) | every job identical |
| 6 | Targeted survey | [T2](batch-2/T2-verify-squash.md#gate-6) | as [harness/survey.md](harness/survey.md) expects |

Oracle (ADR-0004 + ADR-0003): `~/git/sseely/graphviz-carried-1612/build/cmd/dot/dot`,
`GVBINDIR=/tmp/ghl1612-carried`, from `test/corpus/oracle-paths.mjs`. No gate
needs a native run: the expected result is that the head is byte-identical to
the base, so each row's standing against native cannot change. If you run
native anyway, first check `ls /tmp/ghl1612-carried/config8`; if it is missing,
run `GVBINDIR=<dir> <dot> -c`. Check `uptime` before gates 5 and 6. Above 12,
wait. Load was about 40 at planning (other sessions). Planning ran only port
renders: four small layouts and four SVG renders.

Baseline at planning: see [decisions.md](decisions.md#baseline-planning-90033a69).

## Stop conditions

1. A non-test file outside the task's write-set must change. Journal it and
   stop.
2. Gate 5 or gate 6 shows any changed job. The change is meant to be output
   neutral, so a change means a reader of `par`, `next` or `prev` that planning
   missed. Write the diagnosis artifact (which reader, `file:line`, which value
   it read before and after) and stop.
3. The same gate check fails twice in a row after fix attempts. Diagnose to a
   stated mechanism, journal it, and stop.
4. A decision in [decisions.md](decisions.md) turns out wrong. For example, a
   port reader reads `par` before `dfsRangeInit` writes it in the same run, or
   something reads a removed slack node's `next`/`prev`.
5. On the head, `retained.mts` still reports a non-zero `nodesWithPar` or
   `linkedSlackNodes`. Find the writer that runs after `removeAuxEdges`, then
   stop if the fix is outside the write-set.

## Push-forward (decide alone, journal it)

- Test names, test-file placement, and comment wording.
- Which small graphs the tests lay out, provided one has a cluster (so
  `ln`/`rn` exist) and one has a flat or labelled edge (so `makeEdgePairs`
  slack nodes exist).
- Extra inputs for `retained.mts` (c800 if the load allows), and a temporary,
  uncommitted phase marker in `dotPosition` for T2 item 3.
- Filing a residual retainer that T2 item 3 finds, per the queue rules.

## Index

| Doc | What |
|---|---|
| [decisions.md](decisions.md) | AD-1..AD-3, baseline, rollback, auto-confirmed table |
| [batch-1/overview.md](batch-1/overview.md) | T1: clear the references, with tests |
| [batch-2/overview.md](batch-2/overview.md) | T2: gates, heap evidence, journals, squash |
| [harness/retained.mts](harness/retained.mts) | what layout leaves reachable, and the retained heap |
| [harness/position-growth.mts](harness/position-growth.mts) | position's own net heap growth (with `position-growth-marker.py`) |
| [harness/survey.md](harness/survey.md) | gate-6 checks and expected values |
| [harness/reach-ids.txt](harness/reach-ids.txt) | 40 dot corpus ids for gate 6 |
| [diagrams/data-flow.md](diagrams/data-flow.md) | dot position's aux-edge lifetime and where the references drop |
| [diagrams/component-map.md](diagrams/component-map.md) | modules touched and read |
| [decision-journal.md](decision-journal.md) | the mission journal |

| Batch | Status |
|---|---|
| 1: T1 | [x] |
| 2: T2 | [x] |

## Session end

- Add one row to `plans/decision-journal.md` (the project journal) with the
  mechanism, the gates, and the retained-heap numbers.
- Write `.agent-notes/issue-204.md` for novel findings only, for example where
  the port and C differ in who writes `ND_par` (C: `feasible_tree` and
  `dfs_range_init`; port: `dfsRangeInit` only).
- Comment on #204 with the result and the commit. The final message ends with
  the driver's status line.

## Summary (2026-11-30)

**Tasks:** 2 of 2 done (T1 `233c2356`, T2; per-task history under the tag
`issue-204/pre-squash`). The tag is local (not pushed), and `233c2356` is
reachable only from it; the branch holds the one squashed mission commit, whose
three clears in `position-aux.ts` are T1's.

**Mechanism.** C's `remove_aux_edges` (`lib/dotgen/position.c:553-585`) frees
every x-pass aux edge and every slack node, which leaves `ND_par` and the
freed slack nodes' `ND_next`/`ND_prev` dangling. The port's `removeAuxEdges`
did everything except the `free`s, so both were live references: `par` held
one tree edge per node (and through `Edge.tail` a slack node), and each cluster's
`ln`/`rn` reached the other removed slack nodes through its stale `next`.
Origin: `src/layout/dot/position-aux.ts:removeAuxEdgesNode` and
`:removeSlackNodes`. Fix: clear `par` in the first, and the removed node's
`next`/`prev` in the second (AD-1, AD-2). Ruled out as visible to a reader:
every port reader of `par` runs after `dfsRangeInit` in the same `rank2`; no
code walks from a node that has left the `nlist`; gate 5 and gate 6 show no
changed output.

**Gates.**

| # | Gate | Result |
|---|---|---|
| 1 | `npm run typecheck` | exit 0 |
| 2 | `npm test` | exit 0, 627 files, 16010 tests |
| 3 | `bash test/golden/gates.sh` | 5 passed, 0 failed |
| 4 | `npx vitest run test/corpus test/docs` | exit 0, 27 files, 2893 tests |
| 5 | smoke bytediff | 1960 jobs, 1960 identical, 0 diffs, 0 capped |
| 6 | targeted survey | reach 200/200 jobs (40 ids × 5 formats), c100 2/2, c400 2/2 identical; probe 0/0 |

Accepted-row changes: none. Toward-native changes: none. No output changed.

**Numbers** ([harness/results-base.txt](harness/results-base.txt),
[harness/results-head.txt](harness/results-head.txt)). Heap figures from the
probes are MiB (bytes / 2^20), wherever this directory writes "MB" for them.

| Input | `nodesWithPar` base → head | `linkedSlackNodes` | `chainedSlackNodes` | `retainedByLayout` |
|---|---|---|---|---|
| c100 (928 nodes) | 928 → 0 | 200 → 0 | 866 → 0 | 10.1 → 8.4 MiB |
| c400 (8,020 nodes) | 8,020 → 0 | 800 → 0 | 8,028 → 0 | 57.5 → 42.9 MiB |
| c800 (17,502 nodes) | 17,502 → 0 | 1,600 → 0 | 17,474 → 0 | 121.9 → 88.9 MiB |

`linkedSlackNodes` counts the cluster `ln`/`rn` anchors (two per cluster) that
still hold a `next` or `prev`, not what they reach; `chainedSlackNodes` (added
to the probe by the code review) is the number of other removed slack nodes
those anchors reach over `next`/`prev`. `retainedByLayout` is the growth of the
whole post-GC heap across layout, so the evidence is the base − head
difference: 1.7, 14.6 and 33.0 MiB, about 1.9 KiB per node (heap growth divided
by the node count, attributed to the two references; no snapshot summed the
objects). Repeated runs give the same c100 and c400 figures; c800 reads one of
two values 1.2 MiB apart on either tree (head 88.9 or 90.1, base 121.9 or
120.7).

Position's own net growth on c400 (post-GC heap before `createAuxEdges` →
after `removeAuxEdges`, marker and driver in
[harness/position-growth-marker.py](harness/position-growth-marker.py) and
[harness/position-growth.mts](harness/position-growth.mts)): base 80.2 → 92.0
MiB (+11.8), head 80.3 → 77.4 MiB (−2.9). Native: 20.9 → 21.1 MB (issue #204,
the issue's units). The peak heap, inside the x pass, is unchanged.

**Tests.** Red on the base: 12 failing of the 74 tests in the two touched
files (7 branch, 5 layout-level; the two files copied into a `git archive` of
the base). Head: 110/110 across the five `position-aux*.test.ts` files. (T1,
before the code review: 11 of 71, and 107/107.)

**Decisions to review** (all in [decision-journal.md](decision-journal.md)):

- One branch test beyond the brief (two adjacent slack nodes), and extra
  layout graphs (nested and sibling clusters, no cluster; the code review
  replaced T1's record-port graph, which added no coverage: `makeEdgePairs`
  gives every edge a slack node, ports or not).
- The head's −2.9 MB across position was not traced to its objects (under the
  brief's 2 MB growth threshold, so no snapshot was taken).

**Follow-ups:** none filed. No residual retainer was found, and no question
needed a ruling.

**Code review** (`/code-review` over `90033a69..HEAD`, 2026-11-30): APPROVE,
0 Critical, 0 Warning, 21 Suggestions, 0 Notes; all 21 fixed in the mission
commit, none refuted (rows in [decision-journal.md](decision-journal.md)). The
gate table above holds the results of the re-run after the fixes. No output
changed: gate 5 and gate 6 are identical again. One part of one suggestion was
left out: a comment at `dfsRangeInit` (`ns-range.ts` is outside the write-set,
decisions.md phase 2); the precondition is stated at the clearing site and in
`.agent-notes/issue-204.md` instead.
