# Batch 2a — native timings, then the walks

The orchestrator runs these as background processes under `caffeinate -i`, logs in `$BASE/logs/`. **T7 runs
first and alone** (the survey budgets each id from `native-timings.json`). Then T8, whose conformant set scopes
every other walk, so T9–T11 start on the T8 commit. Then at most two of T9–T11 at a time, each with
`*_CONCURRENCY=5`, 1-minute load ≤ 12: T10 (the long serial chain) with T9, then T11 when T9 finishes. Each task
commits only its own files when its run finishes; stage by path, never while a walk reads the files staged.

| ID | Description | Writes | Depends On | Done |
|---|---|---|---|---|
| T7 | [Native timings](T7-native-timings.md) | `test/corpus/native-timings.json` | T6 | [ ] |
| T8 | [Dot survey](T8-dot-survey.md) | `test/corpus/parity.json`, `PARITY-dot.md` | T7 | [ ] |
| T9 | [Dot formats](T9-dot-formats.md) | `dot-parity-dot.*`, `xdot-parity.*`, `json-parity.*`, `map-parity*.*`, `plain-parity-dot.*`, `PARITY-{XDOT,JSON,MAP}.md` | T8 | [ ] |
| T10 | [Engine walks](T10-engine-walks.md) | `parity-{circo,fdp,neato,osage,patchwork,sfdp,twopi}.*` | T8 | [ ] |
| T11 | [Engine formats](T11-engine-formats.md) | `{json,map,plain}-parity-<engine>.*` (7 engines) | T8 | [ ] |

## Every task's acceptance criteria (plus its own)
- Given the regenerated summary, then its oracle version field reads 16.1.3.
- Given the old copy in `$BASE/old/`, then the new file has the same id set, or every missing/added id is
  explained in the journal (the 7 pending inputs are quarantined, so the set should not change).
- Given old vs new, then a verdict-diff table `$BASE/diff/<file>.tsv` (`id  engine  format  old  new`) exists and
  its counts per transition go in the journal row. These tables are T13's input.
- The task's gates pass, except failures T14 owns (registry staleness): recorded, not fixed here.
