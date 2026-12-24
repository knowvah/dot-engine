# Batch 3: nop engines and compound edges

Branch `feature/nop-compound-edges`, worktree `../dot-engine-gaps-nop`. Tasks run in order, inline.

| ID | Description | Agent | Writes | Depends On | Done |
|---|---|---|---|---|---|
| [T9](T9-nop.md) | Nop state, init_nop, engines nop/nop1/nop2, option nop 1|2|3 (#399) | inline | src/layout/neato/, src/gvc/context.ts, src/render/public.ts, src/async/ | — | [x] |
| [T10](T10-xdotbb.md) | _background text under nop (xdotBB) | inline | src/gvc/emit-xdot.ts | T9 | [x] |
| [T11](T11-compound-edges.md) | fdp splines=compound (#354) | inline | src/layout/fdp/ | T9 | [x] |
