<!-- SPDX-License-Identifier: EPL-2.0 -->

# Batch 1: the port

Two commits with no shared file. One session does both; parallel agents are not worth it
for about 20 source lines.

| ID | Description | Agent | Writes | Depends On | Done |
|---|---|---|---|---|---|
| [T1](T1-rank-separation.md) | `ranksep` and `nodesep` as `graph_init` reads them; `int` wrap | inline | `graph-init.ts`, `rank.ts` and tests | — | [x] |
| [T2](T2-page-size.md) | `d2u`, saturated svg header | inline | `math.ts`, `arith.ts`, `svg-graph.ts`, fixture and tests | — | [x] |
