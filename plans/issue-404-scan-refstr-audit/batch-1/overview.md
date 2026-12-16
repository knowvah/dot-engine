# Batch 1: the scanner, then the value readers

T1 and T2 write different files but run in order, inline: both are small enough
that an agent costs more than it saves, and T2's sweep is easier on a tree
whose parser tests are already settled. Neither changes the mark.

| ID | Description | Agent | Writes | Depends On | Done |
|---|---|---|---|---|---|
| T1 | BOM rule, chkNum's byte, `#line` file and line | inline | `src/parser/{dot.pegjs,number-scan.ts,scan-token.ts,lex-diagnostics.ts,index.ts}` + tests | — | [x] |
| T2 | `AttrMap`: values read as C's text | inline | `src/model/{attr-map.ts,node.ts,edge.ts,graph.ts,lazy-attrs.ts}`, the `aghtmlstr` sites, `new Map()` sites tsc lists + tests | T1 | [x] |

Each task ends with gates 1 and 2 green and its probes (survey.md) at their
expected values, then one commit.
