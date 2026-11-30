# issue #203: getDrawOps and cluster draw ops

## Observation: a re-parsed xdot subgraph inherits the root's draw attributes
- **Context**: making `getDrawOps` (`src/render/xdot-public.ts`) return cluster ops by walking the subgraphs of the xdot text it re-parses.
- **Finding**: xdot output writes the root's `graph [_draw_=…, _ldraw_=…]` first. That statement is a declaration default, so the port's parser (like cgraph's `agsubg`) seeds every subgraph opened after it with the root's `_draw_`/`_ldraw_`. A subgraph the engine did not draw therefore holds the root background in `attrs`. `Graph.seededAttrs` records which keys were seeded and not declared in the subgraph's own `graph [...]` statement; a draw key in that set is not the subgraph's. A plain walk over `subgraphs` without this filter repeats the background (12/24 probe jobs instead of 24/24).
- **Impact**: any consumer of re-parsed xdot or dot text that reads a per-subgraph attribute must leave the seeded keys out before treating a value as the subgraph's own. `localGraphAttrs(sg)` (`src/model/cgraph-ops.ts`) already does that (`attrs` without `seededAttrs`); `getDrawOps` and `render/json.ts` both use it. The filter does not depend on where the seed came from: a plain subgraph inside a drawn cluster is seeded with the cluster's `_draw_`/`_ldraw_`, and those are left out the same way (probe `c203-plaininside`). No test of cluster-ness by name or by `cluster=` is needed: `cluster_x [cluster=false]` and `plain [cluster=true]` are both drawn natively on dot, and both carry their own `_draw_`.
- **Confidence**: High

## Observation: which engines write cluster draw attributes
- **Context**: 4 probes × 6 engines, native xdot from the carried 16.1.2 build (`plans/issue-203-drawops-clusters/harness/native/`).
- **Finding**: dot, fdp and osage write `_draw_`/`_ldraw_` for every cluster, nested ones included. neato writes them only for a cluster that is a direct child of the root graph (`cluster_c` in `c203-nested`), not for a cluster inside another subgraph, cluster or not: `lib/neatogen/neatoinit.c:addCluster` walks `agfstsubg(agroot(g))` without recursing, and only on the pack path of `neato_layout`. circo and twopi write none. Cluster statements come in creation order, each before its children, which is the order `emit_clusters` paints.
- **Impact**: an expected op count for a cluster graph depends on the engine. An unfilled frame is 2 ops (`c`, `p`), a filled one 3 (`c`, `C`, `P`), a label 3 (`F`, `c`, `T`).
- **Confidence**: High for these probes and the 32 corpus reach jobs; not surveyed beyond them

## Observation: reading native draw attributes statement by statement
- **Context**: building the expected op stream for the harness without trusting the port's own subgraph handling.
- **Finding**: `plans/issue-203-drawops-clusters/harness/expected-ops.mts` scans the native text for every `graph [ … ]` statement (quote-aware, after joining `\`-newline continuations), takes that statement's draw attributes with no inheritance, and only then uses the port's parser for nodes and edges. The result is the stream as the text states it.
- **Impact**: reusable for any check of per-subgraph attributes in native output, where a parse through cgraph or the port would add inherited values.
- **Confidence**: High

## Observation: the paint order is stated on two docs pages
- **Context**: updating `docs-site/guide/xdot-drawops.md` for the new order.
- **Finding**: `docs-site/guide/types.md` (under `Xdot`) also names the order, as an arrow chain, and so do its 23 locale copies. A grep for the sentence form misses it; `grep -rn "→" docs-site/guide/types.md` finds it. Each locale page's `sourceHash` must be set to `hashSource(<english page>)` from `scripts/i18n-hash.mjs` or `docs:i18n-status` reports it stale.
- **Impact**: a change to `getDrawOps`' order touches 48 docs files, not 24. `docs-site/guide/api.md` describes what `getDrawOps` returns without naming an order ("node shapes, text spans, colors, and fonts"); it was not changed.
- **Confidence**: High
