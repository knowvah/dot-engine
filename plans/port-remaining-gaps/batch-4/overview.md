# Batch 4: Render attributes

Branch `feature/render-attributes`, worktree `../dot-engine-gaps-render`. Tasks run in order, inline.

| ID | Description | Agent | Writes | Depends On | Done |
|---|---|---|---|---|---|
| [T12](T12-labelaligned.md) | labelaligned (#254) | inline | src/gvc/, src/render/svg*.ts | — | [x] |
| [T13](T13-center.md) | center (#307) | inline | src/common/graph-init.ts, src/render/{svg-graph,map}.ts | — | [x] |
| [T14](T14-xdotversion.md) | input xdotversion (#384) | inline | src/render/dot/ | — | [x] |
| [T15](T15-y-invert.md) | yInvert option (#220) | inline | src/render/, src/async/ | T14 | [x] |
