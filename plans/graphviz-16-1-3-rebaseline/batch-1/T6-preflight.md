# T6 — carried build and preflight (orchestrator, no commit)

## Steps
1. `mkdir -p $BASE/{logs,old,diff}`. Record `uptime`.
2. Carried build: `JOBS=6 bash test/corpus/build-carried-oracle.sh > $BASE/logs/T6-build.log 2>&1` (defaults
   after T3: tag 16.1.3, `~/git/sseely/graphviz-carried-1613`, the 1613 carried dirs, pristine cache mirrored).
   It creates a detached worktree only; confirm `git -C ~/git/sseely/graphviz branch --list` is unchanged.
3. Plugin dirs (rebuild any missing `config8`):
   - 16.1.3 pristine: `sh test/corpus/gen-headless-gvbindir.sh` and `… all` (defaults after T3).
   - 16.1.2 carried for T13: `/tmp/ghl1612-carried{,-all}` with `GRAPHVIZ_BUILD=~/git/sseely/graphviz-carried-1612/build`.
   Check each: `dot -V` prints `16.1.3` (16.1.2 for the T13 dirs); the 16.1.3 dirs link `*.8.0.18.dylib`
   (16.1.2: `8.0.17`); `config8` exists.
4. Render `digraph{a->b}` with each of the 8 engines on the 16.1.3 carried, 16.1.3 pristine and 16.1.2 carried
   builds, `-Txdot`; all exit 0. Carried patch effect: `digraph { ab [label="\\Nx"]; ab -> cd [label="\\Ty"]; }`
   `-Tplain` prints `abx` and `aby` labels on 16.1.3 carried.
5. `npx tsx test/corpus/carried-selfcheck.ts` (read its header for what it compares with a non-empty patch
   series); exit 0, or stop 4.
6. Port unchanged (AD-5): build the bundle of `e08b9daf` and of HEAD from clean `git archive` exports
   (`npm run parser:regen && npm run build:js`); sha256 of `dist/index.js` equal. Keep both in `$BASE`.
7. Copy every committed `test/corpus/*.jsonl`, every registry and report this mission regenerates, and
   `test/golden/refs{,-xdot}/` to `$BASE/old/`; copy the main checkout's
   `.claude/mission-logs/survey/8247c3f2-parity.json` to `$BASE/old/parity-8247c3f2.json` (AD-5 dot baseline).
   Delete nothing: each regenerating task deletes **its own** JSONL immediately before its run.
8. Baseline gates on HEAD: typecheck, `npm test`, goldens, corpus + docs. Record counts.
9. Journal row: versions, plugin sonames, self-check result, bundle hashes, gate counts, load.

## Acceptance criteria
- Given the preflight, then both 16.1.3 builds report 16.1.3, plugins are 8.0.18, every engine renders on all
  three builds, the patch probe prints the labels, and the self-check exits 0.
- Given the two bundles, then their sha256 are equal; otherwise STOP (stop 3).
- Given `$BASE/old/`, then it holds the 16.1.2 copy of every file T7–T15 regenerate, and the 8247c3f2 survey.

## Observability / rollback
Journal row only. Reversible (the carried worktree is detached and can be removed).
