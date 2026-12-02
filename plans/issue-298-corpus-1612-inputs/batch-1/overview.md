# Batch 1: the manifest and the classification

T1 changes the quarantine table and regenerates the manifest; T2 measures every
admitted id against native 16.1.2 carried and assigns each divergence. T2 reads
T1's manifest, so they run in order, inline, no parallelism.

| ID | Description | Agent | Writes | Depends On | Done |
|---|---|---|---|---|---|
| T1 | Admit 12 entries, quarantine `2760`, regenerate the manifest, its test, README totals | inline | see [T1](T1-manifest.md#write-set) | — | [x] |
| T2 | Targeted survey of the 13 entries; throw sites; issue comments; `classification.md` | inline | see [T2](T2-classify.md#write-set) | T1 | [x] |

Exit: gates 1, 2 and 4 green after T1 (gate 3 runs in T5).
