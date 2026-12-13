# Known differences from Graphviz

`test/read-graph/oracle.test.ts` compares `readGraph` with Graphviz 16.1.3 on 24 small
graphs. 23 match. This page covers the one that does not, and the one rule the
comparison relaxes.

## Repeated edge `key` (parser bug, not fixed here)

**Input**

```dot
digraph { a -> b [key=k]; a -> b [key=k, z=2]; a -> b }
```

| | Graphviz 16.1.3 | This port |
|---|---|---|
| Edges | 2 | 3 |
| First | `a -> b`, `z=2` | `a -> b`, `key=k` |
| Second | `a -> b`, no attributes | `a -> b`, `key=k`, `z=2` |
| Third | — | `a -> b`, no attributes |

**Cause:** in C the `key` attribute is the edge's name. The second statement finds the
edge named `k` and updates it, and `key` is never stored as an attribute
(`lib/cgraph/grammar.y`). The port's parser treats `key` like any other attribute and
makes a new edge each time.

**Effect:** a graph that writes the same `key` twice between the same two nodes shows an
extra edge, in every output of the port and not only in `readGraph`.

**Status:** outside this mission, which does not touch the parser. The test asserts both
results, so fixing the parser makes it fail, and whoever fixes it removes the exception
and this section.

## Attributes that were never set (by design)

Graphviz returns an empty string for an attribute that is declared somewhere in the graph
but not set for this item. `readGraph` leaves it out (ADR-0007). The comparison therefore
ignores empty values on both sides. `src/api/read-graph.test.ts` checks separately that a
value set to `""` is returned.
