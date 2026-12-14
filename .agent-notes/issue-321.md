# issue-321 mission (cgraph id.c, imap.c, grammar.y): observations (2026-12-13)

## Observation: `agnameof` has one static buffer for nameless objects
- **Context**: messages and labels that name two objects (`%s -> %s`, `\E`).
- **Finding**: `lib/cgraph/id.c:agnameof` writes `%<id>` into `static char buf[32]`. Two nameless
  objects in one call print the last one's id twice. A call that copies each name before the next is
  not affected.
- **Impact**: print two names of one C call with `agNamesOf(a, b)`, in the order of the C's arguments.
- **Confidence**: High

## Observation: a strict graph can hold two edges with the same ends
- **Context**: `strict digraph { a -> b [key=k]; { a -> b [key=l] } }`.
- **Finding**: `ok_to_make_edge` looks in the current subgraph and in the written direction only. A
  keyless statement then takes the first match on the way down the node's splay tree
  (`lib/cdt/dttree.c`), so the answer follows every earlier search and insertion for that node, misses
  included. Nameless and `%` ids are small odd numbers, below every name's address. The order of two
  names is malloc's, and native's output can change from run to run because of it.
- **Impact**: `src/parser/edge-index.ts` keeps the same tree. `DtSplay.search` does not leave C's shape
  after a miss; `dtSearch` (`src/cdt/splay-search.ts`) does. Before trusting a native reference for
  such a graph, run native 30 times.
- **Confidence**: High

## Observation: reading the port's own DOT back is not the identity
- **Context**: json and the draw-op API parse the xdot text the port wrote (`parseRendered`).
- **Finding**: three things change on the way: subgraph edges come first in the text, so parallel edges
  change order; a strict graph can merge two of its edges; an empty port is not written, so a later
  default fills it. `parseRendered` makes one edge per statement, and json pairs the nth edge written
  with the nth one read.
- **Impact**: pair by written order (`edgesWritten`), never by ends and occurrence.
- **Confidence**: High

## Observation: json prints an edge's attributes in stored order
- **Context**: smoke bytediff after a change in how the parser stores edge attributes.
- **Finding**: the port prints statement attributes, ports, then defaults; C prints in dictionary
  order. Both are the same JSON object, but the byte comparison sees the order.
- **Impact**: keep the insertion order in `StmtProcessor.newedge`, or every json output changes.
- **Confidence**: High

## Observation: `agxset` keeps the html flag of a port
- **Context**: `a:<p> -> b`.
- **Finding**: `mkport` calls `agxset`, which sees that the string is html and stores it as html.
  `a:<p>:<e>` goes through `concatPort` and becomes plain text.
- **Impact**: read a port through `textOf`, and print it through `agstrcanon`.
- **Confidence**: High

## Observation: `nomacros` prints after the next token is read, and leaves its line open
- **Context**: `node x=[a=b]` followed by a badly delimited number or a syntax error.
- **Finding**: bison reduces the macro statement once it has the token after it, so a scanner warning
  about that token comes first. The macro text has no newline: the next number warning, syntax error
  or `layout` warning continues its line.
- **Impact**: the PEG parser only records offsets; `src/parser/lex-diagnostics.ts` prints in C's
  order. Do not print from a grammar action.
- **Confidence**: High

## Observation: native's `-Tcanon` text is not an equal plain form of a graph
- **Context**: deciding whether a fuzz difference is the parser's or the layout's.
- **Finding**: it lists the edges of subgraphs first, and dot's routes depend on edge order. A graph
  can equal native in that form and differ in its own. Write the parsed nodes and edges out in their
  own order instead.
- **Impact**: `known` in `harness/fuzz.mjs` misses such graphs; check what it leaves by hand.
- **Confidence**: High
