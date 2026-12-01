# Batch 1: clear the references

One task, one commit.

| ID | Description | Agent | Writes | Depends On | Done |
|---|---|---|---|---|---|
| T1 | AD-1 (`par`) and AD-2 (slack `next`/`prev`) in `position-aux.ts`, red tests first | direct | `src/layout/dot/position-aux.ts`, `src/layout/dot/position-aux.branch.test.ts`, `src/layout/dot/position-aux.release.test.ts` (new) | — | [x] |

Interface T1 → T2: no new export. `removeAuxEdges`, `removeAuxEdgesNode` and
`removeSlackNodes` keep their signatures. After `removeAuxEdges(g)`, every node
that was in `g.info.nlist` has `info.par === undefined`, and every removed
slack node has `info.next === undefined` and `info.prev === undefined`.
