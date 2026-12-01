# Batch 1: collect cluster ops; docs

Two tasks with disjoint write-sets, run in parallel (or in sequence by one
session; either is fine). Each is one commit.

| ID | Description | Agent | Writes | Depends On | Done |
|---|---|---|---|---|---|
| T1 | `collectGraphOps` walks subgraphs (AD-1, AD-2); header and doc comments (AD-3) | direct | `src/render/xdot-public.ts`, `src/render/xdot-public.clusters.test.ts` (new), `src/render/xdot-public.test.ts` | — | [x] |
| T2 | paint-order sentence and cluster bullet, English + 23 locales, `sourceHash` (AD-4) | direct or a `technical-writer` subagent | `docs-site/guide/xdot-drawops.md`, `docs-site/*/guide/xdot-drawops.md` | — | [x] |

Interface T1 → T3: no new export. `getDrawOps(g, opts?)` keeps its signature
and `XdotOp[]` return. Only the stream's content changes, as AD-1 and AD-2
say. T2 documents that order. It must say "graph background and label, then
clusters (each before the clusters inside it), then nodes, then edges".
