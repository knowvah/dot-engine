# T10 — engine walks (`test(T10)`)

`engine-walk.ts` is serial. Run the 7 engines in one background chain, each after deleting its own
`test/corpus/parity-<engine>.jsonl`:

`for e in circo osage patchwork twopi neato fdp sfdp; do rm -f test/corpus/parity-$e.jsonl; caffeinate -i npx tsx test/corpus/engine-walk.ts $e > $BASE/logs/T10-$e.log 2>&1 || break; done`

Defaults (after T3): 16.1.3 carried, `/tmp/ghl1613-carried-all`. #147's chain took 22 h. Budget variables
`ENGINE_TIMEOUT_MULT`, `ENGINE_TIMEOUT_FLOOR_MS`, `ENGINE_ORACLE_TIMEOUT_MS` keep their defaults (record them).
Start after T8 commits.

**Expectations (#363 triage):** #362 fdp `ND_id` ordering (upstream 2879) may make `oracle-nondeterministic` fdp
rows deterministic and move fdp ids where pointer order differed from creation order; #365 pack `sortv`
(only negative `sortv`); neatogen and ortho refactors (no change expected). Native crashes still present on
16.1.3 (fork work items 7–12: `2239` fdp, circo `1447`/`1658` ortho) stay oracle errors. Nondeterministic
engines: a flip alone is not a change until T13b's ≥8 native runs.

## Write-set
`test/corpus/parity-{circo,fdp,neato,osage,patchwork,sfdp,twopi}.{json,jsonl}`.

## Acceptance criteria
- Given each `parity-<engine>.json`, then it records 16.1.3 and the survey's conformant id set less
  `engine-exclusions.json`.
- Given `$BASE/diff/parity-<engine>.tsv`, then transitions per engine are in the journal.
- Given a chain failure (`break`), then the journal names the engine and the log tail, and the chain resumes
  from that engine only after diagnosis.

## Interface contract (consumed by T12)
Committed `parity-<engine>.json` for fdp, neato, sfdp, twopi (attribution reads them) and all 7 (the
oracle-error classifier reads their `oracle-error`/`timeout` rows).

## Observability / rollback
Journal row per engine. Reversible.
