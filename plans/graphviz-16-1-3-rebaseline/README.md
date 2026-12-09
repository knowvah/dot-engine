# Mission: move the oracle to graphviz 16.1.3 and re-baseline (#356)

## Objective

Move every oracle-derived measurement in dot-engine from the 16.1.2 carried oracle to the **16.1.3 carried
oracle**: graphviz 16.1.3 (tag `31c6e755e`) plus upstream's merged fix for upstream 2876 (`e0c59b69a`, MR 5152,
merged after the release), recorded in ADR-0006. Replace the carried patch, point the oracle defaults at the
16.1.3 builds, set the 7 new 16.1.3 corpus inputs aside for #357, regenerate the failure-site inventory, native
timings, the dot survey, every dot and engine walk, attribution and oracle errors, the goldens and the reports.
Then trace **every** changed result to its cause: a 16.1.3 commit and its issue, a port commit on main, or
native variance. `src/` does not change: the head bundle must hash equal to main's `e08b9daf` (AD-5).

**Out of scope:** any `src/` change, including `src/**/__fixtures__` (the ports are #358–#362 and #365);
admitting the 7 new inputs (#357, AD-1); `perf.json`/`PERF.md` and `wasm-perf.json`; `parity-rules.json`;
earlier `plans/`; the main checkout's `.claude/` (after merge, AD-9). Nothing is pushed or signed.

## Startup (every session and after every compaction)

1. Read `~/.claude/docs/reference/autonomous-execution.md` in full.
2. Read this README, [decisions.md](decisions.md), [decision-journal.md](decision-journal.md), then the current
   batch's `overview.md`. Check finished tasks with `git log --oneline origin/main..`.
3. Read [agent-common.md](agent-common.md) and the `.agent-notes/` entries it names.

## Branch and commits

- Worktree `~/git/knowvah/dot-engine-1613`, branch `chore/graphviz-16.1.3-oracle`, on main `e08b9daf` (AD-10).
  Never create another branch; never merge main in.
- **First run only (T0):** commit this brief as `docs(mission): add graphviz 16.1.3 re-baseline brief`.
- `.claude/settings.autonomous.json` in this worktree stays uncommitted: always stage by path.
- One commit per task (T3 and T4 share one: see [batch-1](batch-1/overview.md)). Subject `<type>(TN): <desc>`,
  ≤72 chars, lowercase, no period; lines ≤80; a body when more than 3 files change. End every message with the
  harness-default `Co-Authored-By:` trailer (`~/.claude/rules/commits.md`).
- Types (AD-11): `docs(T1)`, `test(T2)`…`test(T5)`, `test(T7)`…`test(T12)`, `docs(mission)` for T13,
  `test(T14)`, `test(T15)`, `docs(T16)`, `chore(T17)`. No `feat`/`fix`.
- **Commit unsigned, locally only:** `git -c commit.gpgsign=false commit -F <msgfile>`, run standalone (never
  chained with `&&`). Never push, open a PR, sign, rebase, or touch `main` or the main checkout.
- Only the orchestrator writes `decision-journal.md`, `plans/decision-journal.md`, `.agent-notes/`, GitHub
  issues and fork issues. Subagents report findings in their hand-back.

## Quality gates (every committing task)

| Gate | Command | Pass | On fail |
|---|---|---|---|
| Types | `npm run typecheck` | exit 0 | fix, re-run |
| Unit | `npm test` | exit 0 | fix, re-run |
| Goldens | `bash test/golden/gates.sh` | 5/5 PASS | fix (T15 records 16.1.3 failures in `known-failing.json`) |
| Corpus + docs | `npx vitest run test/corpus test/docs` | exit 0 | T14 owns registry-staleness failures |
| i18n (T16) | `npm run docs:i18n-status` | 0 stale × 23 | set each locale's `sourceHash` |
| Port unchanged (T6, T17) | bundle of head vs bundle of `e08b9daf`, built from clean `git archive` exports (`npm run parser:regen && npm run build:js`) | identical sha256 | STOP (stop 3) |
| Coverage (T17) | `npm run coverage` | thresholds met | add tests |

- `$BASE` = `~/git/knowvah/rebaseline-1613` (durable, outside the repo). Long runs go under `caffeinate -i`, in
  this worktree, backgrounded, one log per run in `$BASE/logs/`. Record start, end, 1-minute load, row counts.
- Oracles (after T3, from `test/corpus/oracle-paths.mjs`): **16.1.3 carried**
  `~/git/sseely/graphviz-carried-1613/build/cmd/dot/dot`, `GVBINDIR=/tmp/ghl1613-carried` (dot) and
  `/tmp/ghl1613-carried-all` (other engines). **16.1.3 pristine** (bisect) `~/git/graphviz-16.1.3/build/cmd/dot/dot`,
  `/tmp/ghl1613{,-all}`. **16.1.2 carried** (classification) `~/git/sseely/graphviz-carried-1612/build/cmd/dot/dot`,
  `/tmp/ghl1612-carried{,-all}`; 16.1.2 pristine `~/git/graphviz-16.1.2/build/cmd/dot/dot`, `/tmp/ghl1612{,-all}`.
- `/tmp` plugin dirs lose `config8` overnight: before any native run check `ls <dir>/config8`; rebuild with
  `GRAPHVIZ_BUILD=<build> sh test/corpus/gen-headless-gvbindir.sh [all] <dir>`.
- Concurrency: at most 2 walk processes at once, each with its `*_CONCURRENCY=5`; keep the 1-minute load ≤ 12.
  T7 runs alone. One native `2784` render at a time (up to 67 GB resident). Never edit files a running walk
  reads (`test/corpus/*.ts`, the registries).
- #314 changed the native invocation (runs from the corpus root): no cached native output is reusable, so every
  walk renders native fresh (about 2 h more than #297).

## Stop conditions

1. A task needs a file outside its write-set (T17's is open).
2. The same gate fails twice in a row after fix attempts (state the mechanism first), or the same approach
   fails the same check three times.
3. The head bundle differs from `e08b9daf`'s, or a task would edit `src/`.
4. Preflight fails: `dot -V` ≠ 16.1.3 on either 16.1.3 build, plugins ≠ `8.0.18`, an engine does not render,
   or the carried self-check fails.
5. The cherry-pick of `e0c59b69a` onto 16.1.3 does not apply cleanly, or carrying it would need a fork branch.
6. A result changes while native 16.1.2-carried and 16.1.3-carried outputs are identical (after ≥8 runs on fdp,
   sfdp, neato, twopi) and no named `src/` commit on main explains it.
7. One worsening group of more than 50 ids cannot be tied to a filed issue.
8. A change would contradict AD-1 to AD-11, or evidence shows one is wrong.
9. Anything would push, open a PR, sign, rebase, or touch `main`, the main checkout or its `.claude/`; write in
   `~/git/graphviz*` (beyond `~/git/graphviz-16.1.3/build`); or create or move a fork branch.
10. **Planned stop:** T17 is done. Hand the user the re-sign command and the after-merge steps.

## Push forward (decide alone; journal each)

- File a new `upstream-16.1.3` issue for a 16.1.3 change nobody filed (AD-4), with the native diff.
- File a fork issue (`glab issue create -R sseely/graphviz`) for a new native crash on 16.1.3, with repro,
  exit codes over repeated runs and a backtrace, as work items 7–12 were.
- Compare against ≥8 native runs where the engine is nondeterministic.
- Keep existing caps and quarantine; record capped ids.
- Add native-matching warnings to golden "logs nothing" allow-lists.
- Pre-existing fixes of 1–3 lines in files already being edited; larger → a GitHub issue.
- Wording of journal rows, issue comments, doc prose.
- Missing `$BASE`, plugin dirs or `config8`: T6's steps rebuild them.

## Batches

| Batch | Tasks | Mode | Done |
|---|---|---|---|
| [1](batch-1/overview.md) | T1 ADR-0006 · T2 carried patch · T3+T4 oracle defaults and pending inputs · T5 failure sites · T6 preflight | sequential | [x] |
| [2a](batch-2a/overview.md) | T7 native timings (alone, first) · T8 dot survey · T9 dot formats · T10 engine walks · T11 engine formats | ≤2 runs at once | [x] |
| [2b](batch-2b/overview.md) | T12 attribution + oracle errors | after T10 | [x] |
| [3](batch-3/overview.md) | T13a classify dot · T13b classify engines | parallel, read-only | [x] |
| [4](batch-4/overview.md) | T14 hand registries · T15 goldens · T16 docs | T14 ∥ T15, then T16 | [x] |
| [5](batch-5/overview.md) | T17 close-out, issue comments, planned stop | orchestrator | [x] |

## Documents

- [decisions.md](decisions.md): AD-1 to AD-11 (locked, user-approved 2026-12-07).
- [agent-common.md](agent-common.md): rules every task agent reads first.
- [decision-journal.md](decision-journal.md): append-only execution log; each row also goes to
  `plans/decision-journal.md`.
- Diagrams: [component-map](diagrams/component-map.md), [data-flow](diagrams/data-flow.md).
- Classification output (T13): `classification/dot.md`, `classification/engines.md`.
- Model on: `plans/graphviz-16-1-2-rebaseline/` (#297): its README summary and journal record what moved last
  time and the harness faults met (stale walk rosters, loaded timing capture).

## Conventions

- Diagnosis mode (`~/.claude/rules/diagnosis.md`) for every discrepancy; journal rows carry the artifact.
- Fresh runs only: walkers resume from a JSONL without checking the oracle version, so each regenerating task
  deletes **its own** JSONL immediately before its run; T6 copies the old ones to `$BASE/old/`.
- Model routing: T3+T4, T5, T14, T15 `typescript-pro` (sonnet); T13a, T13b `debugger` (opus); T16 locales
  `documentation-engineer`; T1, T2, T6–T12 and T17 the orchestrator.

## Mission summary (2026-12-09)

**Tasks:** T0–T17 complete (18 planned; T3+T4 one commit; T11 has a second, write-set-preserving commit `02cc354c`;
T13a+T13b one `docs(mission)` commit). Stopped at the planned stop (stop 10). No other stop condition fired.

**Port unchanged (AD-5):** `git diff e08b9daf HEAD -- src` is empty. The head bundle, built from a clean `git archive`
export, is byte-identical to `e08b9daf`'s: `index.js` `a4de31ca…`, `api.js` `3dea0b19…`, `render.js` `b7aee0af…`.

**Gates on head:** typecheck clean; `npm test` 639 files / 16 523 tests; goldens 5/5; corpus+docs 29 files / 2980;
`docs:i18n-status` 0 stale × 23; coverage 97.43 % statements, 93.53 % branches, 98.75 % functions, 98.36 % lines.
`npm run codeql:gate` is the user's, before the PR.

**Survey (dot, 994 ids):** conformant 934 → 943, structural-match 3 → 5 (`2783`, `2784`, #358), diverged 1 → 0,
oracle-error 44 → 46 (registry staleness: #298's 7 admits enter, #314's 5 leave). Every format and engine walk now
covers 942–943 ids (was 933–934).

**Registries (entries before → after):** `accepted-divergences-json` 242 → 238; `-map` 31 → 26; `-engines` per-engine
keys 28 → 23 (2784 ×5); `-plain` 16 → 16; `accepted-divergences.json` 4 → 4; `-dot`, `-xdot` 0 → 0;
`engine-exclusions` 1 → 1. Attribution: twopi exonerated 7 → 9, fdp 22 → 23 (not-cleared 2 → 1), sfdp 289 → 291
(not-cleared 2 → 1), neato 1 → 1. Oracle-error registries: circo 5 → 6 (`graphs-b103`, cap edge), fdp 7, neato 1,
twopi 1 unchanged. Goldens: 313 svg refs change only the version stamp; `known-failing.json` empty.

**Groups per issue (T13: dot 103 rows in 5 groups, engines 450 rows in 11):** #358 pagination saturation (2 ids,
the only worsening group); #362 fdp `ND_id` order (10 rows, 7 ids, improvement); port commits on main `678646ad`,
`dafe3e59` (#303), `f4cc4c1e` (#208); registry staleness #297, #298, #314; native variance; cap edge. #359, #360,
#361 and #365 move no corpus result. No NEW group, no new `upstream-16.1.3` issue, no new fork crash.

**Decisions:** 23 task rows in the journal. Two are flagged for review: the T7 AD-8 load deviation, and the T12
instrumented oracle copy (user-approved). Load casualties were re-measured, and cap-edge ids kept their caps: map fdp
`1652`, circo `graphs-b103`.

**Issues:** comments on #358 (adds `2783`), #362, #359, #360, #361, #365, #357, #266, #356, #363. New follow-ups:
#366 (classifier labels long renders `native-crash`), #367 (locale divergences pages lag English while marked
fresh), #368 (failure-sites scanner prefers test files; classify `getObjId`), #369 (stale `gen-xdot-refs.ts`
header).

**Next (user):** re-sign and PR; after merge, AD-9 local `.claude/` updates; then #357–#362 and #365 drop
"Blocked by #356".
