<!-- SPDX-License-Identifier: EPL-2.0 -->

# ADR-0010: An exact, canonical Delaunay triangulation

## Status

Accepted 2026-12-23 by the maintainer (issue #430), with the differences from the oracle listed
under Consequences. The rules below were decided the same day, for Graphviz and dot-engine
together. ADR-0006 stays the one that names the oracle.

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
2. **The code follows the C draft** function by function: `triangles.ts`,
   `delaunator.ts`, `triangulation.ts` and `predicates.ts` in `src/layout/neato/`.
3. **`robust-predicates` 3.0.3 gives the exact signs.** It is a pinned development dependency
   that esbuild bundles. `cdt-surface.ts` uses it too, in place of the port's own BigInt
   code, with the same signs.
4. **The topological fisheye uses the same triangulation,** so the `delaunator` package goes.
   It drops points that are nearly on one line, which the rules forbid.
5. **Points on one line are still chained in the order of C's `qsort`,** as the oracle does.
   The C draft breaks those ties by number. The port follows once that patch is carried.
6. **Points with a NaN or infinite coordinate get no edges;** the others are triangulated without
   them, as in the C draft. On such input the old code did not end.

## An exception to ADR-0008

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
- Until the C change is carried, the oracle still uses GTS, and its own choice there varies.
  Known divergence A18 describes this.
- `mkSurface`, the constrained triangulation for edge routing, keeps its port of GTS.

## Rollback

Reversible: revert the change. Nothing is stored that depends on it.
