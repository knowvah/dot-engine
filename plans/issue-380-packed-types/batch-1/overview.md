# Batch 1: the check, the fix, CI, the gates

One small batch. Each task builds on the one before, so all run in order,
inline, with no parallelism.

| ID | Description | Agent | Writes | Depends On | Done |
|---|---|---|---|---|---|
| T1 | Packed-package consumer check; run it red on the base build | inline | see [T1](T1-check-script.md#write-set) | — | [x] |
| T2 | `build:types` copies `dot.d.ts`; check goes green | inline | see [T2](T2-ship-dts.md#write-set) | T1 | [x] |
| T3 | CI step, `publish:check`, PUBLISHING.md | inline | see [T3](T3-ci.md#write-set) | T2 | [x] |
| T4 | Gates 1–6, journals, issue comment, squash | inline | see [T4](T4-gates-squash.md#write-set) | T3 | [x] |

Exit: `npm run build && npm run check:packed-types` exits 0, and gates 1–6
are recorded.
