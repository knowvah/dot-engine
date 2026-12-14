# issue-358 mission (saturating conversions): observations (2026-12-14)

## Observation: sscanf returns EOF, not 0, on a blank value
- **Context**: porting `graph_init`'s `ranksep` read (`lib/common/input.c:664-672`).
- **Finding**: the C tests `sscanf(p, "%lf", &xf) == 0` for "no number". On an empty or
  all-space string `sscanf` returns EOF (-1), so the test is false and `xf` keeps what it
  held. `graph_init` uses one `xf` for both separations: `ranksep=""` is the `nodesep`
  value (18 pt by default), not the 36 pt default that `ranksep=abc` gets.
- **Impact**: a `sscanf(...) == 0` test in C has three outcomes. `scanStrtod` returns null
  for two of them; `isSpace` (`src/xdot/strtod.ts`) tells them apart. Tests with `> 0`
  (`init_gvc`) do not have this trap.
- **Confidence**: High (native probes)

## Observation: a saturated unsigned prints as -1
- **Context**: the svg header of corpus `2783` and `2784`.
- **Finding**: `job->width` and `job->height` are `unsigned`, clamped to UINT_MAX by `d2u`
  since 16.1.3, and `svg_begin_graph` prints them with `%d`. A page above 4294967295 pt is
  `height="-1pt"`, and one of 3e9 pt is `-1294967296pt`. The viewBox uses `d2i` and stops at
  2147483647.
- **Impact**: the `| 0` belongs at the print site. `d2u` itself returns the unsigned value.
- **Confidence**: High (native probes and fixture)

## Observation: clamping a value can make a later int wrap reachable
- **Context**: `GD_ranksep` clamped at INT_MAX.
- **Finding**: `edgelabel_ranks` computes `(GD_ranksep(g) + 1) / 2` in `int`. INT_MAX + 1
  wraps in the oracle build, so `ranksep` becomes -1073741824 on a graph with edge labels.
- **Impact**: when a port site starts to saturate, read every C expression that uses the
  field in `int` arithmetic.
- **Confidence**: High (native draws `ranksep=40000000 a->b[label=x]` 113 pt high)

## Observation: an attribute that only a subgraph sets is "" on the root, not missing
- **Context**: review of `graph_init`'s `ranksep` read.
- **Finding**: the parser declares every new attribute on the root with an empty default
  (`lib/cgraph/grammar.y:bindattrs`), so `agfindgraphattr` finds the symbol and `late_string`
  returns `""`. The port's root `attrs` has no such key. `graphAttrDeclared`
  (`src/common/graph-init.ts`) walks the subgraphs for it.
- **Impact**: matters at any C site that tells NULL from `""`: `late_string` with a NULL
  default, or a bare `agget`. `late_double` and `late_int` give the default for both.
- **Confidence**: High (native draws `digraph{subgraph s{ranksep=2} a->b}` 98 pt high, as with
  `ranksep=""`, and 116 pt without the attribute)
