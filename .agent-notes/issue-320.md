# issue-320 mission (cgraph write.c and attr.c): observations (2026-12-13)

## Observation: `write_dict` sees the parents' symbols on the top graph
- **Context**: a subgraph that is laid out and rendered by itself (`subg-after-free` renders).
- **Finding**: `write_dict` calls `dtview(dict, NULL)` only when `top` is false. When the graph being
  written is a subgraph, `dtfirst`/`dtnext` walk its dictionary and its parents', the nearest symbol
  for each name. The output therefore starts with `node [label="\N"]` and every inherited default.
  Native refs: `plans/issue-320-agwrite-attr-audit/harness/subg/` (`subg-write.c`).
- **Impact**: "local symbols only" is right for nested graphs and wrong for the top one.
- **Confidence**: High

## Observation: an html name and a plain one with the same text are one attribute
- **Context**: `digraph { <foo>=1; foo=2 }`.
- **Finding**: cgraph dictionaries compare names with `strcmp`, which does not see the html flag. The
  symbol keeps the string of the first declaration, so the name prints in brackets if that one had
  them. Values are compared as interned pointers (`write_nondefault_attrs`), so there the flag counts;
  `irrelevant_subgraph` uses `strcmp` and ignores it.
- **Impact**: `attrs` is keyed by text; `Graph.htmlAttrNames` says which names print in brackets.
- **Confidence**: High

## Observation: a nameless subgraph's `%N` name is not stable across a re-parse
- **Context**: `-Tjson` reads the port's own xdot text back (`src/render/json.ts:collectDrawLookup`).
- **Finding**: the parser numbers nameless blocks by their place in the text, and counts edges too.
  Text that omits a block, or lists edges after subgraphs, numbers them differently. Pair blocks by
  order (`src/render/json-written-subgraphs.ts`), never by `%N`.
- **Impact**: this was the mechanism of #231.
- **Confidence**: High

## Observation: an edge's `%` key has no text, a node's has a number
- **Context**: `a -> b [key="%x"]` and a node named `"%x"`.
- **Finding**: `agnameof` returns NULL for an edge whose name starts with `%`, so nothing prints. For
  a node or a graph it returns `%<id>`, so native prints `"%3"` where the port prints `"%x"` (#284).
- **Impact**: the writer handles the edge; the node belongs to `id.c` (#321).
- **Confidence**: High

## Observation: the smoke bytediff does not cover `dot` unless asked
- **Context**: gate 5 of a writer mission.
- **Finding**: `test/tools/bytediff.ts` defaults to svg, xdot, json, plain and cmapx.
- **Impact**: set `BD_FORMATS=svg,xdot,json,plain,cmapx,dot` when the dot writer changes.
- **Confidence**: High
