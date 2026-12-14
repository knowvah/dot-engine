# Batch 2: edge labels and map rotation

Inline, sequential: both tasks edit `src/render/map.ts`.

| ID | Description | Agent | Writes | Depends On | Done |
|---|---|---|---|---|---|
| T3 | Every renderer emits an edge's labels through `renderEdgeLabels`. Resolves #252, #280 | inline | see [T3](T3-edge-labels.md#write-set) | T1, T2 | [x] |
| T4 | Map areas follow `rotate=90` (`gvrender_ptf_A` rotation branch). Resolves #247 | inline | see [T4](T4-map-rotation.md#write-set) | T3 | [x] |
