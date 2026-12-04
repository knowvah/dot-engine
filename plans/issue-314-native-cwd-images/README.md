# Mission: issue #314: render image inputs with their images on both sides

## Objective

Every corpus harness runs native `dot` from the repository root, and the port
workers register no image sizer. An input that names an image by a relative
path is therefore judged without its image. On 16.1.2, five such ids (`1879`,
`2619`, `2821_0..2`) are oracle errors because a missing image is now an
error. Ten more (`2352*`, `2636*`, `usershape`, `graphs-nul_val`,
`graphs-val_nul`, `graphs-user_shapes`) are "conformant" against a render that
has no image. This mission makes native run from the corpus root and gives
the port workers a sizer that finds and sizes files as native does. It changes
test tooling and docs only, never `src/`.

Done means:

1. Every native render of a corpus input under `test/corpus/` runs with
   `cwd` = the corpus root, and a fitness test enforces it. Every native cache
   path carries the invocation salt (T1).
2. Every `render-one*.ts` worker registers `test/corpus/corpus-image-sizer.ts`.
   The sizer resolves names as C `safefile` does (corpus root, the root graph's
   `imagepath`) and sizes png/gif/jpeg/svg as `gvusershape.c` does, with a test
   per branch (T2).
3. The render-skip roster and `docs/known-divergences.md` no longer count the
   five #314 ids as render skips. A `#314` roster accepts `oracle-error` (today)
   or `conformant` (after the maintainer's survey) (T3).
4. Gates 1-4 green. Gate 6: all 26 image-referencing ids, on every format and
   engine walk, equal native or keep a divergence that predates the mission.
   The smoke ids render byte-identically under both working directories. One
   squashed commit, `Refs: #314` (T4).

**Measured at planning** on base `e099b939`
([harness/planning.md](harness/planning.md)): from the corpus root native
renders all 15 changed ids. With a fixed-size sizer
([harness/proto.mts](harness/proto.mts)) the port equals native on all 15 in
svg (0 diffs). Other formats and engines were not measured; T4 measures them.

**Out of scope:** `src/` (AD-2); `parity*.json`, walk JSON/JSONL, `PARITY-*.md`
and accepted registries (AD-5: the maintainer's full survey rewrites them);
`docs-site/<locale>/`; the sibling children of audit #335 (#261, #317, #325,
#272); golden fixture generators (`test/golden/gen-*-refs.ts`).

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
- **Base sha:** `e099b939` (the tip at planning). If the tip has moved, use the
  tip at execution start, journal it, and re-check the
  [planning facts](harness/planning.md) if anything under `test/corpus/`,
  `src/gvc/usershape.ts`, `src/common/safefile.ts` or
  `docs/known-divergences.md` changed.
- Per-task commits: first `docs(mission): add issue-314 brief` (this
  directory), then T1-T3 as named in their specs. Commit with
  `git -c commit.gpgsign=false commit -F <msgfile>`.
- **Finish:** squash per [T4](batch-2/T4-finish.md#squash): tag
  `issue-314/pre-squash`, `git reset --soft <base>`, one commit, footer
  `Refs: #314`. Never push, rebase, sign, open a PR, or use `git stash`.

## Quality gates (in order; record each in the journal)

| # | Gate | Command | Pass |
|---|---|---|---|
| 1 | Types | `npm run typecheck` | exit 0 |
| 2 | Unit | `npm test` | exit 0 |
| 3 | Goldens | `bash test/golden/gates.sh` | 5/5 PASS |
| 4 | Corpus + docs | `npx vitest run test/corpus test/docs` | exit 0 |
| 5 | Smoke bytediff | not run when `git diff <base>..HEAD -- src/` is empty | empty |
| 6 | Targeted survey | [T4](batch-2/T4-finish.md#gate-6-targeted-survey) | as T4 states |

Oracle (ADR-0004): `~/git/sseely/graphviz-carried-1612/build/cmd/dot/dot`,
`GVBINDIR=/tmp/ghl1612-carried` (dot) or `/tmp/ghl1612-carried-all` (other
engines), per `test/corpus/oracle-paths.mjs`. Check `config8` first; regenerate
with `GVBINDIR=<dir> <dot> -c`. Check `uptime`; above 12, wait. Point
`XDG_CACHE_HOME` at `$TMPDIR` for any walk you run: the real cache is under
`~/.cache`, outside the write-set.

Baseline at planning: typecheck 0; `npm test` 637 files, 16448 passed. No
`lint` script exists.

## Stop conditions

1. A file outside the task write-sets must change (other than issue comments,
   new issues, and the queue rules' journal and notes). Journal why and stop.
2. The same gate check fails twice in a row after fix attempts. Diagnose it to a
   stated mechanism, journal it, and stop.
3. A `src/` change looks necessary for an image row to equal native. File it
   per the queue rules' "new defects" (C function named, e.g.
   `lib/gvc/gvusershape.c:<fn>`). List the row in the report, and stop only if
   the row is one of the 15 svg rows planning measured as equal.
4. A planning fact differs: native from the corpus root does not render one of
   the 15 ids, or a C reader result differs from the planning table. Diagnose
   (build, file, cwd) and stop.
5. An architecture decision in [decisions.md](decisions.md) turns out wrong
   (e.g. a walker resolves its corpus root from something other than
   `CORPUS_ROOT ?? ORACLE_CORPUS_ROOT`, so the worker's root can disagree).

## Push-forward (decide alone, journal it)

- Helper names and layout; how `spawnCapture` takes the `cwd` (a parameter or
  an options object); how the fitness test finds native spawns.
- Docs wording within T3's list; whether historical measurements in the doc
  ("the 18 render-skip ids left") stay as history.
- How the gate-6 script is structured (in-process port vs spawned workers),
  provided it exercises the real worker registration at least once per format.
- Exempting `-V` and stdin-preflight native calls from the fitness test.

## Index

| Doc | What |
|---|---|
| [decisions.md](decisions.md) | AD-1..AD-5, file table, readiness |
| [batch-1/overview.md](batch-1/overview.md) | T1, T2, T3 |
| [batch-1/T1-native-cwd.md](batch-1/T1-native-cwd.md) | native cwd, cache salt, fitness test |
| [batch-1/T2-image-sizer.md](batch-1/T2-image-sizer.md) | corpus image sizer + workers |
| [batch-1/T3-roster-docs.md](batch-1/T3-roster-docs.md) | render-skip roster and divergences doc |
| [batch-2/overview.md](batch-2/overview.md) | T4 |
| [batch-2/T4-finish.md](batch-2/T4-finish.md) | gates, survey, journals, comments, squash |
| [harness/planning.md](harness/planning.md) | baseline, cwd table, sizes, caches |
| [harness/proto.mts](harness/proto.mts) | planning prototype (fixed sizes) |
| [diagrams/data-flow.md](diagrams/data-flow.md) | one image row: native and port paths |
| [diagrams/component-map.md](diagrams/component-map.md) | touched files |
| [decision-journal.md](decision-journal.md) | the mission journal |

| Batch | Status |
|---|---|
| 1: T1, T2, T3 | [x] |
| 2: T4 | [x] |

## Session end

- One row in `plans/decision-journal.md`; `.agent-notes/issue-314.md`.
- Comment on #314 with the result, and on #335 with one checklist line saying
  #314 is resolved on the queue branch. Close neither.
- The final message ends with the driver's status line.

## Session summary (2026-12-03)

- **Tasks:** T1, T2, T3, T4 done (4/4).
- **Decisions:** 19 journal rows; none flagged for review. Harness faults found
  in T4's own survey (base tree, #350's map guard) were fixed and re-run.
- **Gates:** typecheck 0; `npm test` green; `gates.sh` 5/5; corpus + docs green;
  gate 5 not run (`src/` unchanged); gate 6: controls 49/49 on native and all six
  workers, 884 image rows: 827 equal, 48 unchanged, 2 oracle-nondeterministic,
  7 predating (`1879` fdp/sfdp), 0 lost ([harness/survey.md](harness/survey.md)).
- **Follow-ups:** #354 (fdp `compoundEdges`, `1879`). The maintainer's next full
  survey re-renders native once (new cache segment) and moves the five
  `parity.json` rows from `oracle-error` to `conformant`.
