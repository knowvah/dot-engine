# T13a — classify dot changes (debugger, opus; read-only)

## Context
Batch 2a regenerated the dot survey (`parity.json`) and the dot format walks (agwrite `-Tdot`, xdot, json, map,
plain) against the 16.1.3 carried oracle. `src/` is unchanged (T6 proved the bundle identical), so every changed
result comes from native or from registry staleness. Tie each to its cause. Read
[agent-common.md](../agent-common.md) and the method in [overview.md](overview.md).

## Inputs
- `$BASE/diff/{parity,dot-parity-dot,xdot-parity,json-parity,map-parity,plain-parity-dot}.tsv`,
  `$BASE/diff/T8-gate.txt` (vs the after-queue survey `8247c3f2`) and `T8-gate-committed.txt` (path of `$BASE`
  in your prompt).
- 16.1.2 carried `~/git/sseely/graphviz-carried-1612/build/cmd/dot/dot`, `GVBINDIR=/tmp/ghl1612-carried`. 16.1.3
  carried `~/git/sseely/graphviz-carried-1613/build/cmd/dot/dot`, `/tmp/ghl1613-carried`. 16.1.3 pristine
  `~/git/graphviz-16.1.3/build/cmd/dot/dot`, `/tmp/ghl1613` (patch separation only).
- Inputs: `test/corpus/corpus-manifest.json` paths under `~/git/graphviz-16.1.3/tests` (identical to 16.1.2's for
  every walked id, AD-1).
- Issue triage: #363 body; #358 (`ranksep`/pagination saturation, `2784`), #359 (`basic_merge`), #360 (`_background`
  text ops), #361 (`parseString` escapes); #363's "no port change expected" list (`flat_edges` loop bound,
  `emit_background` stop colours, `storeline`, `getdoubles2ptf`, `nodesep` clamp, refactors) — a change from one
  of those is a finding.
- C history: `git -C ~/git/graphviz-16.1.3 log -p -w 16.1.2..16.1.3 -- lib/<dir>/<file>.c` (read-only).

## Write-set
`plans/graphviz-16-1-3-rebaseline/classification/dot.md` only (the orchestrator creates the directory).

## Acceptance criteria
- Given every row of the dot diff tables, then it appears in exactly one group in `dot.md`.
- Given each group, then it names an issue, `port commit on main <sha>` or `NEW:`, the C commit and
  `file:function` (none for the main-commit group), a one-sentence mechanism and an example hunk.
- Given `oracle-error` transitions, then each is confirmed by a native exit-status change.
- Return only the group table and the counts per issue — no preamble, no trailing summary.

## Observability / rollback
N/A — read-only. Reversible.
