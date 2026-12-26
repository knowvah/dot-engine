<!-- SPDX-License-Identifier: EPL-2.0 -->

# ADR-0010: An exact, canonical Delaunay triangulation

## Status

Accepted 2026-12-23 by the maintainer (issue #430), with the differences from the oracle listed
under Consequences. The rules below were decided the same day, for Graphviz and dot-engine
together. ADR-0006 stays the one that names the oracle.

Amended 2026-12-25: the C is filed as graphviz!5266 to !5269 and carried as oracle patches
0029 to 0036, so the exception to ADR-0008 below has ended. The port follows the filed code,
which differs from the draft in decisions 5 and 6, and `mkSurface` (issue #433) no longer
ports GTS. The amended text is marked.

## Context

Prism overlap removal (neato, fdp, sfdp, circo, twopi) needs a Delaunay triangulation. In
Graphviz the GTS library makes it. The port could not reproduce GTS's order of edges, which
follows memory addresses, so it had its own Bowyer-Watson code. That took quadratic time:
6.6 s for 16,000 points, and an estimated 10 minutes for 148,000.

The maintainer is replacing GTS in `delaunay_tri` with a C port of Delaunator. Both projects
should then give the same edges. Where four points lie on one circle, two triangulations are
valid, and which one an algorithm finds depends on rounding inside it. That is common: the
corners of any upright rectangle are on one circle.

## Decision

1. **The result is fixed by rules, not by an algorithm:**
   - the sign of every orientation and in-circle test is exact;
   - of points with equal coordinates, only the lowest-numbered one gets edges;
   - every other point is a corner, and no point is inside the circle of a triangle;
   - points on one empty circle form a fan from the lowest-numbered of them;
   - edges are (low, high) pairs in ascending order.
2. **The code follows the C** function by function: `triangles.ts`, `delaunator.ts`,
   `triangulation.ts` and `predicates.ts` in `src/layout/neato/`. Amended: also
   `constrained.ts`, the constrained triangulation that `mkSurface` builds on for edge
   routing (graphviz!5269). It turns the edges of the triangulation above until every
   segment is made of edges; of two segments that cross, the later one stays.
3. **`robust-predicates` 3.0.3 gives the exact signs.** It is a pinned development dependency
   that esbuild bundles.
4. **The topological fisheye uses the same triangulation,** so the `delaunator` package goes.
   It drops points that are nearly on one line, which the rules forbid.
5. **Points on one line are chained by x, then y, then number** (amended; graphviz!5267).
   Points without a place come last in the chain.
6. **Points with a NaN or infinite coordinate get no edges;** the others are triangulated without
   them. On such input the old code did not end. Amended: coordinates whose products the
   exact tests cannot hold (a magnitude above 2^201, or below 2^-142 and not 0) are scaled by
   a power of two first, and one that is then still too small counts as 0.

## An exception to ADR-0008

Ended 2026-12-25, when patches 0029 to 0036 were carried. What follows is the record.

ADR-0008 lets a change like this in only once the C one is filed and carried. This one goes in
first, so for now some layouts that matched the oracle do not. The Bowyer-Watson code was not
GTS, but on those graphs it left out the same edges of the convex hull.

The maintainer saw that result and chose to keep the change. The evidence that the oracle will
catch up: 30 corpus layouts whose edges change were compared with a native build of the C draft
(commit `1beb17c7c` of its branch), and 28 match it with no difference. The other two,
`ngk10_4` on sfdp and `2621` on fdp, differed from native before, by as much. The exception covers this change only.

## Consequences

- Layouts with overlap removal can change where points share a circle, and where GTS leaves
  out an edge of the convex hull (3 of 29,974 edges for 10,000 random points).
- Until the C change was carried, the oracle still used GTS, and its own choice there varied.
  Known divergence A18 described this.
- Amended: `mkSurface` gives its triangles in the order of the triangulation, the same in
  every run. Routes through obstacles (`splines=true` and the like in neato, fdp, sfdp,
  circo and twopi) can differ from those of the GTS build, since other triangles give
  another corridor. The port of GTS (`cdt-surface.ts`, `gts-triangle.ts`) is removed.
- Amended: the sweep rounds as the oracle's build does. Its circumcentres and distances
  use fused multiply-add where clang fuses them on arm64, because the order in which
  points are inserted, and so the order of triangles, depends on those last bits. The
  edges do not: the exact tests fix them.

## Rollback

Reversible: revert the change. Nothing is stored that depends on it.
