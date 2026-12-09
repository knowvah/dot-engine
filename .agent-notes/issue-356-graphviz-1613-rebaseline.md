# Issue #356 — graphviz 16.1.3 re-baseline: harness observations

## Observation: walk port budgets shrink when the new native is faster
- **Context**: T9 dot format walks (`dot-walk.ts`, `xdot-walk.ts`) against 16.1.3 at `*_CONCURRENCY=5`.
- **Finding**: the port budget is `max(TIMEOUT_FLOOR_MS 180 s, TIMEOUT_MULT 3 × native ms measured in the same walk)`
  (`test/corpus/dot-walk.ts:350`). Native ms is measured under walk contention, so it is noisy; when it comes out
  lower than last time, slow-port ids (`2095_1`, `2108`, `2343`, `2371`: port alone 83–221 s) fall to the 180 s floor
  and time out at 5-way contention even at load 3–10. They pass at concurrency 1 within the same budgets.
- **Impact**: `pass → timeout` rows after an oracle move are not evidence of a change. Re-measure them by dropping the
  rows from the JSONL and resuming the walk at concurrency 1 (resume renders only missing ids).
- **Confidence**: High

## Observation: sticky oracle-failure cache records load timeouts
- **Context**: T9; `2646` (native 78 s alone) hit the 300 s `ORACLE_TIMEOUT_MS` while other sessions drove load to 116.
- **Finding**: `recordOracleFailure` stores a timeout as sticky under
  `~/.cache/dot-engine/oracle/cwd-corpus-root/failures/<version>/<engine>/<format>/<id>.json`, and `readOracleFailure`
  reuses it whenever the read cap is not larger (`test/corpus/oracle-env.ts:126`). A resumed walk therefore replays
  the load-induced `oracleError` instead of re-rendering.
- **Impact**: before re-measuring an oracle-error row, move its failure record aside.
- **Confidence**: High

## Observation: registry-staleness test reads live walk JSONLs
- **Context**: T9 gates while T10's circo walk was mid-run.
- **Finding**: `test/corpus/registry-staleness.test.ts` reads `parity-<engine>.jsonl` from the working tree, so a walk
  in progress (or a roster change upstream of it) fails `npm test` and golden gate 2 with "declares … but the walk has
  no row" (here `engines circo/2784`, which left the conformant roster when 16.1.3 made it structural-match).
- **Impact**: gate failures of this test during a rebaseline belong to the registry task (T14), not the walk task.
- **Confidence**: High

## Observation: native times near the cap double under parallel load
- **Context**: T10/T11 oracle errors at the cap (circo `2621`, `graphs-b103` at 3600 s; fdp `1652`, circo `2108` at
  300 s); native re-runs on 16.1.2 and 16.1.3 carried.
- **Finding**: outputs were byte-identical on both versions, but times varied about 2× with load. circo `2621` took
  2776 s in the 16.1.2 walk and 2566 s in a quiet 16.1.3 retry, yet 5520 s/5534 s with four renders in parallel at
  load about 6. circo `graphs-b103` passed in 2982 s on 16.1.2 but timed out at 3600 s on 16.1.3 even at load 3–5,
  while attribution ran beside it. engine-walk reads the same sticky failure cache (`failures/<v>/<e>/xdot/<id>.json`).
- **Impact**: an id whose native time sits within about 2× of its cap flips between pass and oracle-error from run to
  run on either version. Classify such flips as cap-edge after native runs on both versions show identical output.
  Never treat them as an oracle change.
- **Confidence**: Medium (per-core scheduling not measured directly)
