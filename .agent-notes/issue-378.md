# Issue #378: three concentrate=true fixes (graphviz!5212)

## Observation: no known input reaches the dead-end or empty-list guards any more
- **Context**: Porting carried patches 0004 to 0006.
- **Finding**: `make_regular_edge`'s close at a vnode with no out edge (#161) and `conc_slope`'s
  fallback for an empty list (#301) were reached only through a repeated cluster edge routed along
  the first one's chain. class2 now marks that edge `IGNORED`. Of 6,000 generated graphs the base
  reaches the dead end on 7 and the fallback on 177; the fixed code reaches neither
  (`plans/issue-378-concentrate-fixes/harness/reach.mjs`).
- **Impact**: C keeps both guards, so the port does too. Their tests cut a laid-out chain by hand
  (`cutChainAfter` in `test/helpers/dot-position.ts`) or call `concSlope` directly. Do not look for
  a corpus id that covers them.
- **Confidence**: High for the corpus and the fuzz; the absence of any input is not proven.

## Observation: an LCG in doubles repeats fuzz graphs
- **Context**: Reusing #376's `random-graphs.mjs`.
- **Finding**: Its LCG multiplies in doubles, loses low bits past 2^53 and can repeat graphs, so its
  "900 graphs" may be fewer. `concentrate-fuzz.mjs` uses mulberry32 with `Math.imul`.
- **Impact**: Use a 32-bit integer generator in a new fuzz.
- **Confidence**: Medium (read from the code; the repeats were not counted).

## Observation: a fixed merge can expose a route failure that was there before
- **Context**: One fuzz graph exits 1 on the carried 16.1.3 and 0 on pristine 16.1.3.
- **Finding**: `digraph G{concentrate=true;rankdir=LR;R[shape=record,label="<p0>x|<p1>yy|<p2>z"];d:w->d;d->d:w;d->e:w;R:p2->e[label=x];a->c;d->d;d->d;R:p0->d;R:p0->d;d->a;subgraph cluster_0{e;subgraph cluster_1{d}}}`
  prints `source point not in any triangle` and `in routesplines, Pshortestpath failed`. Patch 0005
  alone causes the change: the repeated `R:p0 -> d` is drawn once. Pristine 16.1.3 fails in the same
  way on the same graph without `concentrate` and with one `R:p0 -> d`. The port equals native's
  failure in both cases.
- **Impact**: The fault is in the routing of `R:p2 -> e`, not in graphviz!5212. Before blaming a
  patch for a new native failure, draw what the patch draws with pristine native.
- **Confidence**: High for the runs; the routing fault itself was not traced.

## Observation: `null` and `undefined` both end a rank array
- **Context**: A port throw in `conc.ts:computeMaxi`, on the base too.
- **Finding**: `allocateRanks` (`mincross-build.ts:86`) fills a rank, its spare last slot included, with
  `null`, as C's zeroed array has `NULL`; `compactRank` writes `undefined` past a compacted rank, and a
  read past the end gives `undefined` too. A test for `undefined` alone misses the first (#383).
- **Impact**: Port C's `== NULL` on a rank slot as `== null`.
- **Confidence**: High.
