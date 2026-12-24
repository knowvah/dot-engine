# Batch 2: sfdp and neato

Branch `feature/sfdp-neato-gaps`, worktree `../dot-engine-gaps-sfdp`. Tasks run in order, inline.

| ID | Description | Agent | Writes | Depends On | Done |
|---|---|---|---|---|---|
| [T4](T4-quadtree-none.md) | spring_electrical_embedding_slow | inline | src/layout/sfdp/ | — | [x] |
| [T5](T5-quadtree-fast.md) | spring_electrical_embedding_fast and QuadTree_get_repulsive_force | inline | src/layout/sfdp/ | T4 | [x] |
| [T6](T6-rotation.md) | rotate() | inline | src/layout/sfdp/ | — | [x] |
| [T7](T7-label-scheme.md) | label_scheme 1 to 4 (#271) | inline | src/layout/sfdp/, src/layout/neato/overlap-prism.ts | — | [x] |
| [T8](T8-start-self.md) | neato start=self under mode=major | inline | src/layout/neato/{start,init}.ts | — | [x] |
