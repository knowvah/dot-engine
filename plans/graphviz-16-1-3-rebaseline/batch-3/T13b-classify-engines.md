# T13b — classify engine changes (debugger, opus; read-only)

## Context
Batches 2a and 2b regenerated the 7 engine walks, their json/map/plain walks, attribution (fdp, neato, sfdp,
twopi) and the oracle-error registries against the 16.1.3 carried oracle. `src/` is unchanged. Tie every changed
result to its cause. Read [agent-common.md](../agent-common.md) and the method in [overview.md](overview.md).
There is no fresh 16.1.2 engine baseline at main's port (AD-5): expect "port commit on main" groups for ports
merged since the registries were written (the 16.1.2 tranche #298–#303, #314).

## Inputs
- `$BASE/diff/parity-<engine>.tsv`, `{json,map,plain}-parity-<engine>.tsv`, `attribution-<engine>.tsv`,
  `oracle-errors-<engine>.tsv`.
- 16.1.2 carried with `GVBINDIR=/tmp/ghl1612-carried-all`; 16.1.3 carried with `/tmp/ghl1613-carried-all`.
- Issue triage: #363, #362 (fdp `deriveGraph`/`genPorts` `ND_id`; check against #211, #209, #224 and the fdp
  `oracle-nondeterministic` rows), #365 (pack `sortv` `%u`), #360 (`_background` text ops); neatogen/ortho
  refactors (no change expected). Native crashes still on 16.1.3: fork work items 7–12.
- Native nondeterminism: fdp, sfdp, neato, twopi need ≥8 native runs per side before a difference is real; one
  `2784` render at a time (up to 67 GB).
- C history: `git -C ~/git/graphviz-16.1.3 log -p -w 16.1.2..16.1.3 -- lib/{neatogen,fdpgen,sfdpgen,circogen,twopigen,osage,patchwork,pack,ortho,common,pathplan}/` (read-only).

## Write-set
`plans/graphviz-16-1-3-rebaseline/classification/engines.md` only.

## Acceptance criteria
- Given every row of the engine diff tables, then it appears in exactly one group in `engines.md`.
- Given each group, then it names an issue, `port commit on main <sha>`, `native variance` (with the run
  counts) or `NEW:`, plus the C commit and `file:function` where native changed, a one-sentence mechanism and an
  example hunk.
- Given attribution class changes, then each is explained by a group (T14 acts on them).
- Return only the group table and the counts per issue — no preamble, no trailing summary.

## Observability / rollback
N/A — read-only. Reversible.
