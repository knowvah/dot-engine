# Batch 3: printed names, verdicts, gates

Run inline, in order.

| ID | Description | Agent | Writes | Depends On | Done |
|---|---|---|---|---|---|
| T5 | [`agnameof`: static names, `\G`, clusters](T5-agnameof.md) | inline | `src/model/cgraph-ops.ts`, `src/common/{subst,clust-map}.ts`, message sites | T1, T4 | [x] |
| T6 | [Inventory verdicts](T6-verdicts.md) | inline | `harness/verdicts.md`, `@see` tags | T1..T5 | [x] |
| T7 | [Gates, squash, reports](T7-gates-squash.md) | inline | journals, `harness/results/`, notes | T6 | [x] |
