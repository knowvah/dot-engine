# T7 — native timings (`test(T7)`), alone

## Why first
`survey.ts`, `bench.mjs` and `wasm-bench.mjs` read `native-timings.json` (`dotVersion` 16.1.2, 939 ids, #313).
The survey sets each id's port budget from it.

## Command
`caffeinate -i env CAPTURE_FORCE=1 CAPTURE_CAP_MS=3600000 node test/corpus/capture-native.mjs > $BASE/logs/T7.log 2>&1`
(defaults from `oracle-paths.mjs` after T3; `CAPTURE_CONC` default 3; record both). Nothing else heavy runs;
record the load at start, every 15 min, and at end (AD-8). Expect about 1.5–2 h; the slow ids were `1652`,
`2475_1`, `2621`, `tree-share-examples-world` (272–1770 s on 16.1.2).

## Write-set
`test/corpus/native-timings.json`.

## Acceptance criteria
- Given the run, then `dotVersion` is 16.1.3 and the id count equals 939 or the difference is journaled.
- Given old vs new, then the journal lists ids whose native time moved by more than 2× either way, and ids that
  failed or were capped on 16.1.2 and now finish (or the reverse).
- Given a run at 1-minute load > 12 for more than a few minutes, then it is discarded and re-run (AD-8).

## Observability / rollback
Journal row: runtime, load, counts. Reversible.
