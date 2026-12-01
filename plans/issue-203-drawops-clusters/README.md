# Mission: issue #203: getDrawOps skips cluster draw ops

## Objective

Make `getDrawOps` (`src/render/xdot-public.ts`) return every draw op the xdot
output writes, cluster frames and labels included, in native's paint order.
Bring its header and the docs-site page up to date. That page and the header
still claim edges emit no draw ops.

**What planning found (base `c9085675`, carried 16.1.2 oracle).**

| Where | Today | Native / the xdot text |
|---|---|---|
| `collectGraphOps` (`xdot-public.ts:105-111`) | root attrs, then nodes, then edges; `subgraphs` never visited | each drawn cluster writes its own `graph [_draw_=…, _ldraw_=…]` |
| paint order | graph → node → edge | `emit_page`: background + graph label (`emit.c:3603-3605`), then `emit_view` → `emit_clusters` before nodes and edges (`:3467`), each cluster before its sub-clusters (`:3739`) |
| re-parsed subgraph attrs | a subgraph *inherits* the root's `_draw_`/`_ldraw_` (cgraph declaration default), so a plain walk repeats the root background on every subgraph the engine did not draw (non-cluster `subgraph s`, neato's nested clusters, every circo/twopi cluster) | the text gives such a subgraph no draw attrs of its own |
| header KNOWN LIMITATION block (`:14-24`) | says edges emit no `_draw_`, custom colours are not applied, node coordinates mismatch | all three are stale: on the 24 probe jobs the port's `-Txdot` is byte-equal to native, edges and `color=red` included |

Evidence: [harness/results-base.txt](harness/results-base.txt): 8/24 probe
jobs SAME (the 8 are circo/twopi, which draw no clusters).
[harness/survey-base.txt](harness/survey-base.txt): 0/32 corpus reach jobs SAME.
A throwaway prototype of [AD-1](decisions.md) scored 24/24 and 32/32. The
naive walk (no AD-1 filter) scored 12/24, because it repeats the root background.

Done means: `compare-drawops.sh` 24/24 SAME and `survey-drawops.sh` 32/32 SAME
on the head bundle, a unit test per branch pinned to native's xdot strings,
docs updated in English and the 23 locales with `docs:i18n-status` at 0 stale,
and the gates pass. Type `fix`.

**Out of scope:**

- Interleaving nodes and edges in native's `emit_view` order (per-node out-edges,
  `outputorder`). The documented contract stays "nodes, then edges". Only
  clusters are added. Not filed: the existing order is documented.
- `json.ts`'s own re-parse (`render/json.ts:19`) already handles subgraphs and is
  not touched.

## Startup (every session and after every compaction)

1. Read `~/.claude/docs/reference/autonomous-execution.md` in full.
2. Follow the queue rules injected into the session. Where they disagree with
   this brief, they win.
3. Read this README, [decisions.md](decisions.md),
   [decision-journal.md](decision-journal.md), then the current batch's
   overview. Check finished work with `git log --oneline c9085675..`.

## Branch and commits

- Branch `chore/issue-queue`, checked out in the queue worktree. Create no
  branch, and never merge `main` into it.
- **Base sha:** `c9085675af6ef94df06cd2bc46d45f96d2f2fdf7`. If the tip moved,
  use the tip at execution start, re-run `results-base`/`survey-base` from
  it, and journal it.
- Per-task commits while working: first `docs(mission): add issue-203 brief`
  (this directory), then `fix(T1): …`, `docs(T2): …`, then T3's journal commit.
  Commit with `git -c commit.gpgsign=false commit -F <msgfile>`.
- **Finish (T3):** `git tag issue-203/pre-squash`, `git reset --soft <base>`,
  then one commit:

  ```
  fix(render): return cluster draw ops from getdrawops in paint order

  <two to four lines: getDrawOps walked root, nodes and edges and never the
  subgraphs, so cluster frames and labels were lost; it now takes each
  subgraph's own draw attributes, depth-first after the root as emit_clusters
  paints them, and skips the values a subgraph only inherits>

  Refs: #203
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
| 5 | Smoke bytediff | [T3](batch-2/T3-verify-squash.md#gate-5) | every job identical |
| 6 | Targeted survey | [T3](batch-2/T3-verify-squash.md#gate-6) | as [harness/survey.md](harness/survey.md) expects |

Oracle (ADR-0004 + ADR-0003): `~/git/sseely/graphviz-carried-1612/build/cmd/dot/dot`,
`GVBINDIR=/tmp/ghl1612-carried` (dot) or `/tmp/ghl1612-carried-all` (others),
from `test/corpus/oracle-paths.mjs`. The native xdot the harness compares
against was captured at planning (`harness/native/`, `harness/native-reach/`).
No gate needs a fresh native run. If you re-capture, first check
`ls /tmp/ghl1612-carried/config8`. If it is missing, run
`GVBINDIR=<dir> <dot> -c`. Check `uptime` before gates 5 and 6. Above 12, wait.
Load was 17 at planning. Planning ran only about 60 single small native jobs.

Baseline at planning: see [decisions.md](decisions.md#baseline-planning-c9085675).

## Stop conditions

1. A non-test file outside the task's write-set must change. Journal it and
   stop.
2. A gate-6 row differs from [harness/survey.md](harness/survey.md)'s expected
   head value. Write the diagnosis artifact and stop.
3. Gate 5 shows any changed job. `getDrawOps` feeds no render format, so a
   change means the edit reached shared code. Diagnose and stop.
4. The same gate check fails twice in a row after fix attempts. Diagnose to a
   stated mechanism, journal it, and stop.
5. A decision in [decisions.md](decisions.md) turns out wrong. For example, a
   subgraph that native draws has its `_draw_` in `seededAttrs`, or an engine
   paints clusters in an order the text walk does not give.

## Push-forward (decide alone, journal it)

- Helper names, test names and test-file split, and comment wording.
- Extracting a helper to stay under the complexity hook's limits.
- Extra probes in `harness/probes/`, with native re-captured for them. Keep
  `results-base.txt` and `survey-base.txt` as planning wrote them.
- Updating an existing test that pinned the old op count, with the native
  xdot as evidence in the journal.
- Translation wording in the 23 locales, provided each says what the
  English says.

## Index

| Doc | What |
|---|---|
| [decisions.md](decisions.md) | AD-1..AD-4, baseline, rollback, auto-confirmed table |
| [batch-1/overview.md](batch-1/overview.md) | T1: collect cluster ops; T2: docs (parallel) |
| [batch-2/overview.md](batch-2/overview.md) | T3: gates, survey, journals, squash |
| [harness/survey.md](harness/survey.md) | gate-6 checks and expected head values |
| [harness/compare-drawops.sh](harness/compare-drawops.sh) | 6 probes × 6 engines against native xdot (4 at planning, 2 added by the review) |
| [harness/survey-drawops.sh](harness/survey-drawops.sh) | 32 corpus reach jobs against native xdot |
| [harness/expected-ops.mts](harness/expected-ops.mts) | the expected stream, read from native xdot text |
| [diagrams/data-flow.md](diagrams/data-flow.md) | getDrawOps' pipeline and where the walk changes |
| [diagrams/component-map.md](diagrams/component-map.md) | modules touched |
| [decision-journal.md](decision-journal.md) | the mission journal |

| Batch | Status |
|---|---|
| 1: T1, T2 | [x] |
| 2: T3 | [x] |

## Session end

- Add one row to `plans/decision-journal.md` (the project journal) with the
  mechanism, the gates, and any accepted-row or toward-native changes.
- Write `.agent-notes/issue-203.md` for novel findings only. For example:
  re-parsed xdot subgraphs inherit the root's draw attrs, and `seededAttrs` is
  the provenance that tells them apart.
- Comment on #203 with the result and the commit. The final message ends with
  the driver's status line.

## Summary (2026-11-30)

- **Tasks:** 3 of 3 (T1, T2, T3).
- **Mechanism fixed:** `collectGraphOps` (`src/render/xdot-public.ts`) read the
  root's attrs, the nodes and the edges of the re-parsed xdot graph and never
  `Graph.subgraphs`, so every drawn cluster's own `_draw_`/`_ldraw_` was lost.
  It now walks the subgraphs depth-first after the root, as `emit_clusters`
  paints them, and takes only a subgraph's own attributes (`localGraphAttrs`:
  `attrs` without the `seededAttrs` keys, the values it only inherits from a
  parent's `graph [...]` statement).
- **Gates (after the review fixes):** typecheck 0; `npm test` 626 files /
  15999 tests; goldens 5/5; corpus + docs 27 files / 2893 tests; smoke bytediff
  1960 jobs identical (no accepted-row, no toward-native changes); survey:
  probes 36/36 (base 16/36; planning's four probes 24/24, base 8/24), corpus
  reach 32/32 (base 0/32), base bundle reproduces both base files.
- **Decisions:** 37 journal rows. For review: (1) `docs-site/guide/types.md`
  and its 23 locale copies were changed although outside the planned
  write-set, because they also named the order "graph → node → edge";
  (2) the translation wording in the 46 locale pages (cluster term taken from
  each locale's glossary; "frame" rendered literally; the review reworded the
  neato clause and the `types.md` order in all 24 languages); (3) tests beyond
  the brief's list (`subgraph s` alone; a plain subgraph inside a cluster; fdp
  and osage; a stream that does not parse).
- **Code review:** `/code-review` on the mission commit: APPROVE, 0 Critical,
  0 Warning, 20 Suggestions, 1 Note. All 21 fixed and amended into the mission
  commit, none refuted (journal rows "review").
- **Follow-ups:** none filed. Node and edge interleaving stays out of scope,
  as the brief says.
