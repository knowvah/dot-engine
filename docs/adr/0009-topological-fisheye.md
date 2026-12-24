<!-- SPDX-License-Identifier: EPL-2.0 -->

# ADR-0009: The topological fisheye as an entry point of its own

## Status

Accepted 2026-12-23 by the maintainer, who chose to bundle Delaunator the same day. It
names no oracle: ADR-0006 stays the one that does. (ADR-0008 is the one on speed patches.)

Amended by [ADR-0010](0010-exact-delaunay-triangulation.md): the port's own exact
triangulation replaces the Delaunator package of decision 4. Of four points on a circle,
the diagonal from the lowest-numbered one is now used, so a view can differ from 2.16.0.

## Context

dot-explorer shows graphs of 150,000 nodes. It needs a view that keeps detail around a
node the user picks and merges distant nodes. Graphviz has that in `lib/topfish`, which
only its viewer Smyrna uses. The explorer does the drawing, the clicks and the animation.

## Decision

1. **`@knowvah/dot-engine/topfish` exports `createFisheye`** and its types. The other
   entry points do not re-export it, and it loads neither the parser nor the layouts, so
   their bundles do not change by a byte and it can run in a small worker.
2. **It takes and returns typed arrays only,** so that a worker can transfer them.
3. **It is a port** of `lib/topfish/hierarchy.c`, `rescale_layout_polar` of
   `rescale_layout.c`, `UG_graph` of `lib/neatogen/delaunay.c`, `makeHier` and
   `positionAllItems` of `cmd/smyrna/hier.c`, and `makeGraph` and the order of calls in
   `changetopfishfocus` of `cmd/smyrna/topfisheyeview.c`.
4. **Delaunator 5.1.0 makes the triangulation,** as a pinned development dependency that
   esbuild puts into `dist/topfish.js`. The package keeps zero runtime dependencies.
   `THIRD-PARTY-NOTICES.md` ships with its licence (ISC) and that of robust-predicates
   (Unlicense).
5. **C's own steps are the test.** `test/topfish/dump.c` includes the original sources and
   records every step. The tests replay C's neighbour lists and random numbers, because
   both depend on the machine, and compare every later step exactly.

## Differences from C

The picture is C's in every case where C has one, given the same neighbour lists and
random numbers, except for the first two rows of the second list.

Same result, reached differently:

- **Each item is kept once.** C keeps up to 51 full levels, though most nodes of a level
  can be copies of nodes below it. Here an item is a node, or two items merged on some
  level: at most `2n - 1` items whatever the number of levels.
- **It stops at the first level that merges nothing.** C goes on to level 50. Whether two
  nodes may merge depends on neither the order nor the random numbers, so all further
  levels equal that one. They do not change the picture: an item shown on any of them has
  the same nodes and place. The C program checks that its levels are indeed equal.
- **Common neighbours of a hub are looked up in a sorted copy of its list.** C walks the
  hub's whole list for each of its neighbours, which is quadratic for a star.

Other results:

- **The focus is always an item of its own.** C can merge it when more than `fineNodes`
  nodes lie on the same place.
- **Points on one line are joined from end to end,** as `delaunay_tri` does. C's
  `UG_graph` gets no edges for them, and then divides by zero.
- **The positions are always finite,** where C divides by zero: one node, all nodes at one
  place or on one line, or a whole neighbourhood at one place. A density of 0 becomes
  the smallest other one. A direction without extent stays at 0. If a distortion is so
  strong that numbers leave the range of a double, the view is not distorted.
- **The order of neighbours is by index.** C's follows memory addresses, so C itself can
  give another picture from run to run. Of four points on a circle, either diagonal may be
  there.
- **The random numbers are those of macOS,** from the start for each `createFisheye`, so a
  file always gives the same picture. C calls `rand()` without a seed.
- **`ids` are not C's `globalIndex`,** which Graphviz removed in October 2026. It counted
  the nodes of every level, so a node that was not merged had another number on each
  level. Here the same nodes always have the same id.
- **`size` is not cut to whole numbers.**

Left out: several foci at once, animation, colours, labels, and finding the node at a
place on the screen (`find_closest_active_node`, `find_physical_coords`,
`find_old_physical_coords`). Also the half of `make_coarse_graph` for a graph without
weights, since `makeGraph` always gives weights.

## Alternatives considered

- **Use `delaunayTri` of `src/layout/neato`.** Rejected: it takes quadratic time, about 10
  minutes for 148,000 points. Replacing it is #430.
- **Write the sweep algorithm here.** Rejected by the maintainer: more code to own, for
  the same result.
- **Export it from `/api` and the root.** Rejected: every user of the root would load it.

## Consequences

- The release is a minor version; nothing that exists changes.
- With `dist2Limit: false`, a node next to a hub can take long: C looks at all paths of
  three edges, and so does the port.
- A version of Delaunator that breaks ties differently changes pictures. It is pinned, and
  its update needs a look at that.

## Rollback

Reversible until a release carries it. After that, removing the entry point or changing
its types is a breaking change and needs a major version.
