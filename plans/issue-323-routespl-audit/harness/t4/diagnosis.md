C: lib/dotgen/dotinit.c:initSubg

# #277: `pack` + flat-adjacent edge with ports (c277-pack-small)

Probe: `digraph { pack=true; {rank=same; a; b} a:s -> b:n; c -> d }`.
Oracle: carried 16.1.2 build. Not a routespl.c defect.

## Mechanism

The port's `initSubg` (the per-component setup of C's `doDot` pack loop) omits
C's `GD_gvc(sg) = GD_gvc(g)`, so a pack component `_cc_N` has no `gvc`. When
`make_flat_adj_edges` builds its aux graph it copies `GD_gvc(auxg) =
GD_gvc(g)` with `g` = that component, so the aux graph has no text measurer,
`commonInitNode` skips the shape/port sizing for the aux nodes, and they keep
the un-rotated size and un-rotated compass ports copied from the originals
inside a `rankdir=LR` aux layout. The aux route is then computed in a wrong
frame.

## Origin

- C: `lib/dotgen/dotinit.c:313` (`GD_gvc(sg) = GD_gvc (g);` in `initSubg`,
  307-317, called per component at `dotinit.c:440`). Consumer:
  `lib/dotgen/dotsplines.c:1205` (`GD_gvc(auxg) = GD_gvc(g);`).
- Port: `src/layout/dot/pack-components.ts:194-200` (`initSubg` copies
  nodesep, ranksep, rankdir, flip, concentrate; no `gvc`). Consumers that
  expose it: `src/layout/dot/splines-flat.ts:87` (`auxg.info.gvc =
  g.info.gvc`, a faithful copy of C 1205), `src/common/nodeinit.ts:86-88`
  (`layoutMeasurer` reads `g.root.info.gvc?.textMeasurer`), `:358-360`
  (`commonInitNode` falls to `initNodeDefaults` when the measurer is
  undefined), `:342-344` (`if (!n.info.lw)` keeps the cloned values).
  No-pack graphs get `gvc` on the graph itself at `src/gvc/context.ts:339`,
  which is why every no-pack control equals native.

## Causal chain

1. `doDot` pack arm: `initSubg(_cc_0, root)` leaves `_cc_0.info.gvc`
   undefined (root has it, `context.ts:337`).
2. `dotLayout(_cc_0)` reaches `make_flat_adj_edges(g=_cc_0, ...)`; `cloneGraph`
   + `auxg.info.gvc = g.info.gvc` gives `auxg.info.gvc === undefined`.
3. `dotInitNodeEdge(auxg)` -> `commonInitNode`: `layoutMeasurer(auxg)` is
   undefined, `initNodeFromLabel` is not run, `initNodeDefaults` keeps
   `lw/rw/ht = 27/27/36` cloned from `a`/`b` (C re-runs `gv_nodesize(n, flip)`
   in the LR aux: `lw/rw/ht = 18/18/54`) and the edge ports stay
   `a:s -> b:n` = `(0,-18.32) side=1` / `(0,18.32) side=4` instead of the
   LR-rotated `(-18.32,0) side=8` / `(18.32,0) side=2`.
4. `dot_position(auxg)` therefore lays out 36-high nodes (`b y=90`, `a y=18`
   vs native `y=117`, `y=27`); `routesplines_` gets a different path (5 boxes,
   start theta pi/2 vs native 3 boxes, theta 0): the loop leaves `a`'s east
   side over the top instead of dipping below the rank.
5. The copied spline gives `a:s -> b:n` = `e,7.6793,18 118.32,18 ...`
   (over the top) and the component bb/y positions follow (pack translates by
   bb). Native: `e,27,50.65 99,12.008 ...`.

## First differing dump line

Entry state (graph `_cc_0`, `isroot=0`, `flip=0`, `cnt=1`; `b` order 0 coord
(0,18), `a` order 1 coord (72,18); ports of `a->b`) is identical on both
sides, as are the pack and no-pack call counts (once, `cnt=1`).
The first differing line is the aux graph after `dot_position`:

    native: AFTER_POSITION node b rank=0 order=0 coord=(0,117) lw=18 rw=18 ht=54
    port:   AFTER_POSITION node b rank=0 order=0 coord=(0,90)  lw=27 rw=27 ht=36

(Port-side, `AUXGVC auxg.info.gvc=false measurer=false auxt.lw=27 auxt.ht=36`
directly after `dotInitNodeEdge`; the no-pack control prints
`gvc=true measurer=true auxt.lw=18 auxt.ht=54`.) The aux edge `a->b` ports
differ in the same step (see Causal chain 3).

## Ruled out

- `routespl.c` (AD-6): with `gvc` supplied the port's `routesplines_` input
  (S1 boxes, start/end ports) for `a->b` and `b->a` equals native's to 17
  digits, and the output is byte-equal; before that the S1 inputs differ only
  because the aux layout above differs. No routespl.c function sees a
  different input for equal state.
- Which arm runs `make_flat_adj_edges`: native and port both call it once with
  `g=_cc_0`, `cnt=1`; identical entry (nodes, orders, coords, ports).
- Orientation / `makefwdedge`: native `e0` is the fwd copy `b->a` (tn=b,
  hn=a); the port derives the same pair via `flatLeadPair`; `del` basis equal.
  No-pack-reversed control (same order b,a) equals native.
- Aux graph attributes: native clones only an empty `rank=` graph attr; port's
  `cloneGraph` sets nodesep/ranksep/flags/rankdir flip identically
  (`ranksep=36 nodesep=18 flip=1`).
- `reposition` step, `dotneato_postprocess`, `transformf`/`del`: the
  counterfactual below makes all of them equal after the one change.
- libm drift: values equal to 17 digits after the change.
- Counterfactual (scratch copy only, gated by env): adding
  `sg.info.gvc = root.info.gvc` to the port's `initSubg` makes
  `c277-pack-small` dot and xdot byte-identical to the carried-oracle output
  (`cmp` clean), and the aux dump equals native's (node sizes, coords, ports,
  S1 boxes, splines, `DEL (-72,-8.2419887...)`, copied spline up to the
  port's known pre-normalization orientation, which the no-pack control shows
  identically).
- Instrumented native fidelity: the instrumented build (fprintf traces only)
  produced dot and xdot byte-identical to the real oracle for the probe and
  for `c277-reversed-nopack`.

## Implied fix (not applied)

Add `sg.info.gvc = root.info.gvc` to `initSubg` in
`src/layout/dot/pack-components.ts` (C `dotinit.c:313`), with a test that
pins `c277-pack-small` dot and xdot to native. C's `initSubg` also copies
`GD_charset` and `GD_fontnames`; the port's omits those too (not examined here:
check whether the port has an equivalent field before deciding to add them).
This is the shared primitive: any packed component laying out a flat-adjacent
edge with ports (or labels) through the aux graph is affected, so the fix is
one line at the origin and needs no change in `splines-flat.ts` or in any
`routespl` file.

## Files

`native-pack.trace`, `port-pack.trace`, `native-nopack-reversed.trace`,
`port-nopack-reversed.trace`, `port-pack-with-gvc-counterfactual.trace`
(stderr dumps, `T4 ` lines; `norm.py` canonicalizes doubles for diffing),
`native-trace.patch` (fprintf instrumentation, against the carried 16.1.2
source), `port-trace.patch` + `run-port-trace.mts` (port instrumentation and
runner, against HEAD `36529d5d`).
