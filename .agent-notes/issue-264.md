# issue-264: agsubg copies the parent's graph attributes

## Observation: a C probe measures API-call orders DOT text cannot express
- **Context**: deciding what `agsafeset` and `agsubg` do when a parent's
  graph attribute changes after a subgraph exists, then a grandchild opens.
- **Finding**: a small C program linked against the carried build's
  libcgraph and libgvc answers it directly:
  `plans/issue-264-agsubg-agmakeattrs/harness/agsafeset-order.c`, compiled
  with the include and `-L`/`-rpath` line in that mission's
  `batch-2/T3-gates-and-finish.md` (headers from
  `~/git/sseely/graphviz-carried-1613/lib`, libraries from its `build/lib`),
  run with `GVBINDIR=/tmp/ghl1613-carried`. It prints `agget` values and
  renders `-Tdot`; the output is the fixture
  `src/api/__fixtures__/agsafeset-order.native-16.1.3.txt`.
  Measured: a subgraph keeps the value it copied when it was made; a
  grandchild made after a root update copies the root's new value (the
  copy reads the nearest *symbol's* defval, not the parent's record value);
  `agsafeset` on a subgraph gives it a local symbol, so that value prints.
- **Impact**: any builder-API ordering question (no DOT statement order
  reproduces it) can be checked against C this way instead of reasoning from
  the source.
- **Confidence**: High

## Observation: `serialize` prints a parsed subgraph's seeded values
- **Context**: planning #264.
- **Finding**: `serialize` (`src/parser/index.ts`) writes a parsed
  subgraph's inherited values (`subgraph cluster_a { label=R; ... }` for an
  inherited root label). It is the port's own writer, with no C
  counterpart, so the queue's C-file filing rule does not apply; recorded
  here, not filed.
- **Impact**: a builder graph now carries seeded values too (agsubg seeds),
  so `serialize` of a builder graph prints them the same way.
- **Confidence**: High (run on the head: builder and parsed `digraph G { label=R; subgraph cluster_a { a } }` both serialize `label=R;` inside cluster_a)

## Observation: the docs translation lint needs every English fence per locale
- **Context**: T2 added a code example to `docs-site/guide/build-a-graph.md`.
- **Finding**: `test/docs/translation-lint.test.ts` (`fences` check) fails
  each locale page whose fence count or bodies differ from English. A new
  English fence must be copied verbatim into all 23 locale pages; the
  `sourceHash` stale banner alone does not cover it.
- **Impact**: a docs change that adds or edits a code fence touches every
  locale page; one that changes prose only does not.
- **Confidence**: High
