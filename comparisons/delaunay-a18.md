<!-- SPDX-License-Identifier: EPL-2.0 -->

# Overlap removal: an exact Delaunay triangulation against GTS (A18)

## Status

**CLOSED** on 2026-12-26: patches 0029 to 0036 carry graphviz!5266 to !5269, and every graph
below passes in xdot against the oracle that has them
([U13](../docs/known-divergences.md#u13)). The json, map and plain tables are regenerated
afterwards. The rest of this page is the record from before.

**ACCEPTED** by the maintainer on 2026-12-23
([#430](https://github.com/knowvah/dot-engine/issues/430),
[ADR-0010](../docs/adr/0010-exact-delaunay-triangulation.md),
[A18](../docs/known-divergences.md#a18-delaunay-edges)). It ends when Graphviz's own
`delaunay_tri` follows the same rules and that patch is carried in the oracle.

## Mechanism

Prism overlap removal joins nodes by the edges of a Delaunay triangulation
(`lib/neatogen/overlap.c`, `call_tri`). The oracle gets it from GTS.

- GTS starts from one large but finite triangle around the points. A flat triangle at the
  convex hull can have a corner of that large triangle inside its circle, and then GTS leaves
  out the hull edge. The exact triangulation has every hull edge.
- Four points on one circle have two valid triangulations. GTS takes the one it reaches first,
  and the port the one the rules of ADR-0010 give.

An added or different edge changes the matrix that prism solves, so nodes move. The
Bowyer-Watson code this replaced also started from a finite triangle, and left out the same
hull edges on these graphs.

## Differences from the oracle

Rows of the committed walks that matched carried 16.1.3 before the change and do not now. The
largest difference is in points, over the json, cmapx and imap output. The last column compares
the port's xdot, at a tolerance of 0.01, with a native build of the C draft (commit `1beb17c7c`
of the local branch `feature/delaunay-tri-exact`).

| Engine | Graph | Edges added / removed | Largest difference | Formats that differ | New port against the C draft |
|---|---|---|---|---|---|
| circo | `tree-graphs-undirected-ngk10_4` | 3 / 0 | 0.02 | xdot, json | 0 differences |
| fdp | `1718` | 1 / 0 | 4.20 | xdot, json | 0 differences |
| fdp | `2095_1` | 1 / 0 | 0.72 | xdot, json | 0 differences |
| fdp | `2108` | 14 / 0 | 1.00 | xdot, json | 0 differences |
| fdp | `graphs-b100` | 3 / 0 | 138.73 | xdot, json, map | 0 differences |
| fdp | `graphs-b104` | 3 / 0 | 138.73 | xdot, json, map | 0 differences |
| fdp | `graphs-badvoro` | 1 / 0 | 1.14 | xdot, json | 0 differences |
| fdp | `graphs-root` | 2 / 0 | 1.00 | xdot, json | 0 differences |
| fdp | `linux.i386-b102` | 3 / 0 | 8.60 | xdot, json, map | 0 differences |
| fdp | `nshare-root_twopi` | 4 / 0 | 932.79 | xdot, json, map | 0 differences |
| fdp | `share-b102` | 4 / 0 | 9.13 | xdot, json, map | 0 differences |
| fdp | `share-b51` | 1 / 0 | 40.00 | xdot, json | 0 differences |
| fdp | `windows-b102` | 1 / 0 | 190.20 | xdot, json, map | 0 differences |
| twopi | `2242` | 80 / 40 | 83.72 | xdot, json, plain | 0 differences |
| twopi | `tree-graphs-undirected-ngk10_4` | 1 / 0 | 0.25 | xdot, json | 0 differences |

Two went the other way. `ngk10_4` on neato now matches the oracle in xdot and json; it was
recorded as oracle-nondeterministic. `b103` on fdp now matches in xdot, json and map.

`b51` is recorded as oracle-nondeterministic too, because native's own output varies in a few
places. The difference listed here is this one, not that variation.

## How it was checked

1. Every corpus graph that can reach the triangulation was laid out with a build that runs the
   old and the new code on the same points and counts the edges that differ.
2. Each graph with a difference was walked again in xdot, json, map and plain.
3. The rows that no longer match were compared with the C draft, above.

## Reproduce

```sh
GVBINDIR=/tmp/ghl1613-carried-all \
  ~/git/sseely/graphviz-carried-1613/build/cmd/dot/dot -Ktwopi -Txdot 2242.dot > native.xdot
npx tsx test/corpus/render-one-xdot.ts 2242.dot twopi > port.xdot
npx tsx test/golden/compare-xdot.ts port.xdot native.xdot
```
