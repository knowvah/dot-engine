# Batch 1: the manifest and the classification

T1 changes the quarantine table and regenerates the manifest. T2 measures every
admitted id against native carried 16.1.3 on every engine and assigns each
divergence. T2 reads T1's manifest, so the two run in order, inline, with no
parallelism.

| ID | Description | Agent | Writes | Depends On | Done |
|---|---|---|---|---|---|
| T1 | Admit the 7 inputs and `2760`, regenerate the manifest, update its test and the README | inline | see [T1](T1-manifest.md#write-set) | — | [x] |
| T2 | Targeted survey of the 8 ids on 8 engines; attribution; issue comments; `classification.md` | inline | see [T2](T2-classify.md#write-set) | T1 | [x] |

Exit: gates 1, 2 and 4 are green after T1 (gate 3 runs in T5).
