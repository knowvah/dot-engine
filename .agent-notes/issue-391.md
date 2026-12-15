<!-- SPDX-License-Identifier: EPL-2.0 -->
# issue-391: twopi arrows rows and the oracle pin list

## Observation: a hand edit to a walk row lasts only until the next survey
- **Context**: Marking five twopi rows `oracle-nondeterministic` (#391).
- **Finding**: On a divergence `probeOracleDraws` (`test/corpus/oracle-nondeterminism.ts`)
  reads a per-machine record under `~/.cache/dot-engine/oracle/.../draws/<release>/<engine>/<format>/<id>.json`
  before drawing native again. A record of `nDraws: 1` (a 4-draw probe that missed
  rare variation) makes every later walk on that machine write `diverged`, so editing
  `parity-<engine>.jsonl` by hand is undone by the next survey. See also
  `issue-297-graphviz-1612-rebaseline.md` (failure records replay the same way).
- **Impact**: Change a walk row's status through the walk's inputs, not the row.
- **Confidence**: High

## Observation: how oracle pins work
- **Context**: Same.
- **Finding**: `test/corpus/oracle-nondeterministic.json` (engine -> format -> id ->
  `{ nDraws, runs, histogram, oracle, measured, ref, issue }`) is read by the probe
  before the per-machine record. A pinned key returns the pin's `nDraws` with no draw
  and no record. The probe runs only after a row diverges, so a pinned row that
  equals native still reads `pass`. `test/corpus/oracle-pins.test.ts` fails when a
  pin's committed row (xdot -> `parity-<engine>.jsonl`, json -> `json-parity-<engine>.jsonl`)
  reads anything but `oracle-nondeterministic` with the pinned `nDraws`, or `pass`.
- **Impact**: To re-walk only some rows, copy the `.jsonl` without them to `$TMPDIR`,
  run `engine-walk.ts <engine> <tmp.jsonl>` with `XDG_CACHE_HOME` in `$TMPDIR`
  (resume walks only the missing ids), then splice the rows back. The walk rewrites
  the committed `parity-<engine>.json` from the temp row order: back it up first.
- **Confidence**: High
