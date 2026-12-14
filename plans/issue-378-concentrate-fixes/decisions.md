<!-- SPDX-License-Identifier: EPL-2.0 -->

# Decisions: issue #378

## Auto-confirmed (unattended)

No person confirmed these; each names what was rejected and the evidence.

### AD-1: One commit for the three fixes

The MR keeps them together because 0006 draws correctly only with 0004 and 0005. The same shows in
the port: #234's graph differs from native in 10 plain lines on the base, in 2 with 0005 alone, and
in 0 with all three; `mr-449-*` still differs with 0006 alone (2 and 1 lines).
**Rejected:** one task per patch. The steps between would have native references that no oracle gives.

### AD-2: The reversed test reads the ends after the swap

- **Context:** C swaps `tn` and `hn` for a reversed flat edge first and then compares `tn` with
  `agtail(orig)`. The port's `getPortConfig` compares `fe.tail`, before `resolveEndpoints` swaps.
- **Decision:** follow the C: resolve the ends first, then choose the ports from them.
- **Evidence:** this also fixes a defect without `concentrate`. On
  `harness/probes/line-no-concentrate.gv` and `line-record-no-concentrate.gv`, pristine and carried
  native print the same, the base differs (a flat edge clipped with the wrong port) and the
  prototype equals native. 5 of 4,000 generated graphs without `concentrate` change output; none
  that equalled native regressed.
- **Rejected:** keeping `fe.tail` and adding only the new condition: a known divergence in the
  function being ported.

### AD-3: IGNORED is set only where C sets it

`handleClusterMergeable` sets `IGNORED` only in the branch where `prev` has a `to_virt`. The flat
branch still merges, under `concentrate` too, as in C. The flag is read from the dot root, as the two
neighbouring handlers do. `interclexp` skips the edge after `agContainsEdge` and leaves `prev` as it
is.

### AD-4: The dead-end and empty-list guards stay; their tests cut the chain by hand

- **Context:** 2764 and 2765 were the only corpus inputs that reached `conc_slope`'s empty-list
  fallback (#301) and `make_regular_edge`'s close at a vnode with no out edge (#161).
- **Finding:** with the fixes no known input reaches either. 6,000 generated graphs (`reach.mjs`):
  the base reaches the dead end on 7 and the fallback on 177, the prototype on 0 and 0. Both came
  from a repeated cluster edge routed along the first one's chain; that edge is now `IGNORED`.
- **Decision:** keep the guards, because the C keeps them. Cover them with chains cut by hand after
  position, as the last block of `edge-route-chain.dead-end.test.ts` already does, and with the
  existing unit tests of `concSlope`.
- **Rejected:** removing the guards (the C has them); dropping their tests (the branches would have
  no coverage).

### AD-5: #234 is reported, not closed

Its graph equals native in six formats with the prototype. The repeated `Top:Target -> Low:n` and
`Top:Target -> Est:n` edges are no longer routed on their own. The old difference was never traced,
so the mechanism may survive elsewhere. T4 comments on #234 and leaves the closing to the maintainer.

### AD-6: map_path is a follow-up

- **Finding:** `cluster-path.ts:portsEqSimple` requires the tail ports of both edges to be defined or
  both undefined. C's `map_path` (`cluster.c:67-129`) calls `ports_eq`, which looks at the first
  edge's tail port only. So of `d:n->f; d->f` into a cluster the second edge is not merged and is
  drawn apart. With `ports_eq` in a scratch copy, the four probe graphs tried equal native:
  `digraph G{d:n->f;d->f;subgraph cluster_0{f;}}`, `digraph G{b:w->c;b->c;subgraph cluster_2{b;e}}`,
  `digraph G{f:w->b;f->b;subgraph cluster_0{f;}}` and
  `digraph G{c:e->b;c->b;subgraph cluster_0{subgraph cluster_1{c}}}`. 700 generated graphs with and
  700 without `concentrate`: 2 fixed in each, 0 regressed.
- **Decision:** T4 files it. It is not one of the issue's four functions and it changes output
  without `concentrate`.
- **Two more differences read there, effect not measured:** the port lowers `ve`'s count in the
  single-edge branch, where C does not; and it calls `safe_other_edge` where C calls `other_edge`.

### AD-7: Commit type `fix`

`fix(dot): port three concentrate=true fixes`. Layouts change for graphs with `concentrate=true`,
and for the few of AD-2. No API change.

## Planning evidence

Prototype on `e6b97d14` against the carried oracle, 2026-12-13:

| Check | Result |
|---|---|
| Five rows in svg, json, plain, cmapx, xdot, dot | equal native, stderr included; the base differs in all but cmapx |
| `harness/probes/` (10 graphs), the same formats | equal native, stderr included |
| `concentrate-fuzz.mjs`, 1,400 graphs, `dot` | differing graphs 683 to 107, 0 regressed |
| The same without `concentrate`, 1,000 graphs | 59 to 58, 0 regressed |
| The same on the seven other engines, 100 graphs each | output unchanged |
| Smoke bytediff, 1,960 jobs | all identical, 0 capped |
| `bytediff.ts` on `targeted-ids.txt`, `dot`, 5 formats | 525 jobs, 20 diffs: the five rows in svg, xdot, json, plain; 0 capped |
| `bytediff.ts` on `engine-ids.txt`, the seven other engines, 5 formats | 1,435 jobs, all identical, 0 capped |
| Full unit suite | 13 red of 17,259, all in the three files of T2 |
| Typecheck | exit 0 |

How the ids were chosen: `targeted-ids.txt` is every applicable corpus input that contains
`concentrate` (21) and every one under 50 kB that names a port on an edge (84). 2470, 2471 and 2646
have ports too but are over 700 kB. `engine-ids.txt` is the `concentrate` inputs under 10 kB and
every fourth of the port inputs under 10 kB, for the engines that share `clip_and_install`.

## Found on the way

The 107 graphs that still differ were reduced by deleting statements one at a time. They differ on the base too, and
most reduce to a graph without `concentrate`:

| Family | Example | Home |
|---|---|---|
| Parallel edges into a cluster, one with a port | AD-6 | new follow-up |
| A ported self-loop beside an unported one | `digraph G{c->c:w;c->c;}` | #232 |
| `splines=line` across ranks | `digraph G{splines=line;c->e;R->c;e->R;}` | #334 |
| `newrank` with a `source` or `sink` set | `digraph G{newrank=true;d->e;d->f;{rank=sink;d}}` | #333 |
| The order of a merged edge's pieces | `digraph G{concentrate=true;f->f:n;a->a;f->c;b->e;c->a;b->c[label=x];e->c;}` | #334 |
| Opposite edges around a cluster, one with a port | `digraph G{d->e;d->c;c->d:n;subgraph cluster_2{c;a}}` | #334 |

#376's `random-graphs.mjs` uses an LCG in doubles, which loses bits and can repeat graphs, so its
"900 graphs" may be fewer. `concentrate-fuzz.mjs` uses mulberry32.

## Operational readiness

- **Observability:** N/A, no new observable operation.
- **Rollback:** Reversible: revert the commit; no data or API change.
- **Scale:** one port comparison per merged virtual edge.
- **Failure mode:** a changed layout on a graph with `concentrate=true`, or a wrongly clipped end on
  any engine. Detected by gates 5 and 6, the fuzz, and the maintainer's full bytediff.
- **Compatibility:** graphs with `concentrate=true` can gain edges that were dropped before, or lose
  a duplicate.
