# T8 — dot survey (`test(T8)`)

## Commands
1. `rm -f test/corpus/parity-1613-probe.json`
2. `caffeinate -i env SURVEY_CONCURRENCY=5 PARITY_OUT=parity-1613-probe.json npx tsx test/corpus/survey.ts > $BASE/logs/T8.log 2>&1`
   (defaults: 16.1.3 carried, `/tmp/ghl1613-carried`). About 1–4 h.
3. Two gates, both kept as the change list:
   - vs the committed registry: `npx tsx test/corpus/rules-gate.ts test/corpus/parity-1613-probe.json test/corpus/parity.json > $BASE/diff/T8-gate-committed.txt`
   - vs the after-queue baseline at main's port (AD-5): `npx tsx test/corpus/rules-gate.ts test/corpus/parity-1613-probe.json $BASE/old/parity-8247c3f2.json > $BASE/diff/T8-gate.txt`
   Differences between the two are registry staleness.
4. `mv test/corpus/parity-1613-probe.json test/corpus/parity.json`; `npm run survey:dashboard` (writes
   `PARITY-dot.md`).

## Expectations
#358 (`ranksep`/pagination saturation) should move `2784`'s width, height and viewBox (#358 body);
#359 (`basic_merge` saturation) reaches only huge-weight inputs; the render-skip ids stay oracle errors.

## Write-set
`test/corpus/parity.json`, `test/corpus/PARITY-dot.md`.

## Acceptance criteria
- Given the new `parity.json`, then its oracle version is 16.1.3 and its id set equals the old one.
- Given `$BASE/diff/T8-gate.txt` and `$BASE/diff/parity.tsv` (built against `parity-8247c3f2.json`), then every
  transition count (conformant, structural-match, diverged, errored, oracle-error) is in the journal, against
  the baseline's 945 conformant and 46 oracle-error.
- Given the probe file, then it no longer exists in the worktree.

## Observability / rollback
Journal row: runtime, load, counts. Reversible.
