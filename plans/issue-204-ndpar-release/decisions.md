# Decisions: issue #204

## Architecture decisions (pre-made)

**AD-1: `removeAuxEdgesNode` sets `n.info.par = undefined`.** It runs once for
every node in the root `nlist`, slack nodes included, which is the same set
the x-pass `dfsRangeInit` gave a `par`. Clearing it there drops the last
reference to each tree edge at the point where C frees the edge
(`position.c:remove_aux_edges`, `:560-561`).
*Evidence that no reader sees it:* every port reader of `par` runs inside a
`rank2` call, after `initCutvalues` → `dfsRangeInit` has written `par` for every
node of the spanning tree (README, "Why no reader can see the change"). No
`rank2` runs on the root after `dotPosition`. C has the same property, by a
second route: `feasible_tree` writes `ND_par` of every node to 0 first
(`ns.c:669`, through `ND_subtree_set`).
*Consequence:* a port-only line with no C counterpart. Its comment says so and
cites both C writers. The `@see` stays `position.c:remove_aux_edges`.
*Scope (added by the code review):* the clear runs only when `dotPosition`
reaches `removeAuxEdges`. When `createAuxEdges` refuses an aux edge,
`dotPosition` returns first (`position.ts:193-194`), as C's `dot_position`
returns before `remove_aux_edges` (`position.c:135-139`), so that failed layout
keeps the aux edges and slack nodes built so far, and the rank pass's `par`,
until the graph is dropped. (The earlier return after `dotConcentrate`,
`position.ts:185-188`, is before any aux edge exists.) That is unchanged from
the base and out of scope for #204.
*Rejected:* (a) clear `par` in `freeTreeList` (`ns.ts:324`), so that every
`rank2` drops it. That changes `rank()` for every caller, and the rank pass's
`par` is overwritten by the x pass anyway: the retention the issue measured is
the x pass's. (b) Write `par = undefined` at the top of `feasibleTree`, as C's
`ND_subtree_set(n, 0)` does. That does not release anything after the last run,
which is the defect.

**AD-2: `removeSlackNodes` sets the removed node's `next` and `prev` to
`undefined`.** It does this inside the `SLACKNODE` branch, after the neighbours
are restitched. The loop has already read `nnext` before the write, so the walk
is unchanged. C frees the node there (`:580-581`).
*Evidence:* the cluster `ln`/`rn` slack nodes stay reachable through
`Graph.info.ln`/`rn` by design (out of scope, README). Their stale `next`
reaches more slack nodes, and those reach their own neighbours. The probe
counts 800 such linked nodes on c400 on the base and 0 with the prototype.
The 800 are the `ln`/`rn` anchors themselves (two per cluster); the code
review's extended probe counts 8,028 further removed slack nodes reached from
them over `next`/`prev` on the base ([harness/results-base.txt](harness/results-base.txt)).
No port code walks `next` from a node that is no longer in the `nlist`.
*Consequence:* the existing `removeSlackNodes` tests keep passing. A new
assertion checks the removed node's links.

**AD-3: tests assert references, not heap bytes.** Unit tests (vitest) check
`par`, `next` and `prev` directly: per function in
`position-aux.branch.test.ts`, and once through a real dot layout. Heap sizes
are evidence in T2 (`retained.mts`), not a test. GC timing makes a byte
threshold flaky.
*Rejected:* a vitest heap assertion under `--expose-gc`. The suite does not run
with that flag, and the numbers depend on the load.

## Baseline (planning, `90033a69`)

- `npm run typecheck` exit 0. `npm test`: 626 files, 15999 tests, all pass.
- `retained.mts`: [harness/results-base.txt](harness/results-base.txt).
- Working tree clean at session start (apart from this new directory).
- No lint script exists. `typecheck` is the static gate.

## Rollback

Reversible, with no migration: no API, data format or output changes. Only
object lifetimes after `dotPosition` change.

To roll back, restore three files to the base and leave the record in place:

1. `src/layout/dot/position-aux.ts`: the two port-only blocks (the
   `next`/`prev` clear in `removeSlackNodes`, the `par` clear in
   `removeAuxEdgesNode`) and their JSDoc lines.
2. `src/layout/dot/position-aux.branch.test.ts` and
   `src/layout/dot/position-aux.release.test.ts`: their assertions fail without
   the clears, so they go with the source
   (`git checkout 90033a69 -- src/layout/dot/position-aux.ts src/layout/dot/position-aux.branch.test.ts`
   and `git rm src/layout/dot/position-aux.release.test.ts`).
3. Keep `plans/issue-204-ndpar-release/` and `.agent-notes/issue-204.md`
   (CLAUDE.md keeps `plans/`), so do not `git revert` the whole squashed
   commit. Add a row to `plans/decision-journal.md` that records the rollback
   and why.

The local tag `issue-204/pre-squash` keeps the per-task history; it is not
pushed.

## Operational readiness

N/A for SLIs, dashboards, flags and on-call: this is a library with no service
or telemetry. Effect: lower live heap from the end of dot position to the end
of render, about 1.9 KiB per node (c400: heap left by layout 57.5 → 42.9 MiB).
The peak is unchanged. Cost: two or three field writes per node, once per
layout.

## Auto-confirmed (unattended)

| Phase | Decision | Rejected | Evidence |
|---|---|---|---|
| 0 | Pick #204: the lowest open `queue:ready`, no "Blocked by", no open `queue:planned` | — | `gh issue list` |
| 1 | Lightweight scan. `docs/architecture/overview.md` is 43 days older than HEAD | Reuse it | `git log -1 --format=%ct` |
| 2 | Write-set: `position-aux.ts` and its branch test, plus one layout-level test | Touch `ns*.ts`, `position-cluster.ts`, docs | AD-1 (a), README "Out of scope" |
| 3 | AD-1: clear `par` in `removeAuxEdgesNode` | `freeTreeList`; `feasibleTree` | above |
| 3 | AD-2: clear the removed slack node's links | Clear `Graph.info.ln`/`rn` | `makeLrvn`'s `if (g.info.ln) return` (`position-cluster.ts:62`) |
| 3 | AD-3: reference assertions | Heap-byte test | GC and load dependence |
| 4 | Reversible; no docs (peak unchanged, A14 gives peak RSS) | Update A14 | A14 table, `docs/known-divergences.md:1291` |
| 5 | T1 (code + tests), then T2 (verify, evidence, squash) | One task | the brief's verify step is long. Two tasks keep the commits readable |
| 6 | Gate 5 and gate 6 expect zero changed jobs | Allow toward-native changes | the change is meant to be output neutral |
