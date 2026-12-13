# T1: save real Graphviz output

**Task:** write a small C program that prints what Graphviz itself reports for each node
and edge, run it on about 20 small DOT cases, and save the result for T5.

**Writes:** `test/read-graph/dump.c`, `cases.json`, `expected.json`, `regenerate.mjs`

**Reads:** [contract.md](../contract.md#shape-of-the-saved-graphviz-output);
[decisions 4 and 5](../decisions.md#4-positions-follow-cs-rule);
`test/corpus/oracle-paths.mjs`; `test/corpus/gvbindir-defaults.test.ts:1-20`

**How**

- `dump.c` reads one graph with `agread` and prints JSON. Walk nodes with
  `agfstnode`/`agnxtnode`, edges with `agfstout`/`agnxtout`, attributes with
  `agnxtattr` and `agxget`. `aghtmlstr` says whether a name or value is HTML. Read `pos`
  with `sscanf("%lf,%lf")`. Sort edges by `AGSEQ`.
- Print **every** declared attribute, including empty ones. T5 removes what
  decision 2 leaves out.
- `regenerate.mjs` takes the build folder from `ORACLE_GRAPHVIZ_BUILD`, compiles
  `dump.c` into a temporary folder and rewrites `expected.json`. Headers are in the
  checkout's `lib/cgraph` and `lib/cdt`; libraries are in the build's `lib/cgraph` and
  `lib/cdt` and need `-rpath`. Planning compiled such a program this way.
- Do not write a Graphviz path anywhere: `gvbindir-defaults.test.ts` fails if a file
  under `test/` contains one.
- CodeQL scans C too. Check every return value and use no fixed-size string buffers.

**Cases to cover**

- A default declared before, after and twice around a node; first declared in a subgraph;
  in a subgraph opened twice; reset to `""`; overridden by the node with `""`
- A node first created at the root, then listed in a subgraph that has its own default
- The same for edges; edge ports; a strict graph that repeats an edge
- Two edges between the same nodes; a self-loop; an undirected graph; an empty graph
- HTML names and values, next to the same text unquoted; non-English text; an escaped
  quote and a line break in a value
- `pos` as `1,2`, `1,2!`, `1,2,3`, `.5,+1`, `-1e2,3`, ` 1 , 2`, `1 2`, `abc`, `""` and absent
- `a -> b [key=k]` written twice

**Done when**

- Given the patched build, running `regenerate.mjs` twice gives identical files.
- Given `a; node [x=1]; b`, the saved `x` is `""` for `a` and `1` for `b`.
- Given no Graphviz build, `regenerate.mjs` says what is missing and changes nothing.
- `expected.json` records `16.1.3`, read from the build rather than typed in.

**Quality bar:** batch gates pass; every source file starts with the SPDX line.
**Observability:** N/A, no new observable operations.
**Rollback:** reversible.
**Commit:** `test(T1): save graphviz attribute output for the read API`
