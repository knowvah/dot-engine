# T12 — attribution and oracle errors (`test(T12)`)

## Lesson from #147
The classifier and attribution once defaulted `GVBINDIR` to the dot-only dir, so every non-dot engine failed in
~1 s and was filed `harness-error`. Check the first rows of each log: ~1 s per id or any `harness-error` means
the plugin dir is wrong — stop, fix, rerun fresh.

## Commands
1. Attribution, one engine at a time (each takes the oracle's sha1 and refuses to resume 16.1.2 rows):
   `for e in twopi fdp sfdp neato; do caffeinate -i env ATTR_ORACLE_TIMEOUT_MS=3600000 npx tsx test/corpus/attribute-divergence.ts $e --fresh > $BASE/logs/T12-attr-$e.log 2>&1 || break; done`
2. Oracle errors: `caffeinate -i npx tsx test/corpus/oracle-error-classifier.ts circo fdp neato osage patchwork sfdp twopi > $BASE/logs/T12-oe.log 2>&1`

## Write-set
`test/corpus/attribution-{fdp,neato,sfdp,twopi}.{json,jsonl}`, `test/corpus/oracle-errors-{circo,fdp,neato,osage,patchwork,sfdp,twopi}.json`.

## Acceptance criteria
- Given each attribution summary, then the oracle sha1 is the 16.1.3 carried binary's, there are 0
  `harness-error` rows, and the row set equals the engine's diverged/structural rows in T10's `parity-<engine>.json`.
- Given old vs new attribution, then the journal counts class changes; these feed `accepted-class.ts`, so T14
  reads them.
- Given each `oracle-errors-<engine>.json`, then the journal lists ids that left or entered the oracle-error set,
  with the native exit status on each version.

## Observability / rollback
Journal rows. Reversible.
