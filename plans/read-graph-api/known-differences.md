# Known differences from Graphviz

`test/read-graph/oracle.test.ts` compares `readGraph` with Graphviz 16.1.3 on 24 small
graphs. All match. This page covers the one rule the comparison relaxes.

Until #321 (issue #379) a repeated edge `key` made an extra edge here.

## Attributes that were never set (by design)

Graphviz returns an empty string for an attribute that is declared somewhere in the graph
but not set for this item. `readGraph` leaves it out (ADR-0007). The comparison therefore
ignores empty values on both sides. `src/api/read-graph.test.ts` checks separately that a
value set to `""` is returned.
