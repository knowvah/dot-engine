# Decisions: issue #323 (audit: common/routespl.c)

C reference: `~/git/graphviz-16.1.2/lib/common/routespl.c` (the carried build's
copy is byte-identical: no oracle patch touches it). Port:
`src/common/splines-routespl.ts`. Base `0fd71f5e`.

## AD-1: diagnostics are emitted at C's call site, with C's text

Each `agerrorf`/`agwarningf` of `routesplines_` and `checkpath` is called in the
port function that ports the C block holding it (`checkPath`,
`addForwardCorner`, `addReverseCorner`, `routeSplinesInternal`), before the
same early return C takes. Text is C's format string, `%d`/`%zu` as decimal,
no trailing `\n` (the port's `agerrorf` appends it, as the existing
`below threshold` call shows). `printPath` (#151) follows the two
`LL coord > UR coord` errors, as C's `printpath` does.

Rejected: returning a failure descriptor to `routeSplinesInternal` and printing
there (moves the side effect away from C's site for no gain).

## AD-2: `__LINE__` in the `illegal values` message is the oracle's line

C prints its own source line. On 16.1.2 that is **340** (forward loop) and
**374** (reverse loop): `grep -n __LINE__ routespl.c`, and native prints
`line 340` on `tests/2723.dot` (harness/native/c229-2723.err), which confirms
the line-of-the-`__LINE__`-token rule that gives 374. Two named constants in
`src/common/splines-constants.ts` (for example
`ROUTESPL_ILLEGAL_FWD_LINE = 340`, `ROUTESPL_ILLEGAL_REV_LINE = 374`), each with
a comment that they are 16.1.2's (ADR-0004) and move with the oracle.
#229's 375/409 were 16.1.1's.

## AD-3: `routeSplinesInternal` resolves C's `realedge`

C walks `pp->data` through `ED_to_orig` to the first `NORMAL` edge before
anything else (`routespl.c:271-277`), and uses it for three things the port
lacks: `cannot find NORMAL edge` (no such edge), `edge is a loop at %s`
(`agtail == aghead`, checked after the flip and before the polygon loops, and
returning with the boxes still flipped, as C does), and the names in the
reclaim warning (AD-4). The port already has this walk for its diagnosis dump
(`dumpEdgeNames`, `DumpEdgeLike`); promote it to a production helper used by
both. `pp.data` is set by `beginpath` (`src/common/splines-path-begin.ts:233`),
as in C. Native never prints either error on the corpus
(`test/corpus/failure-sites.json` notes: "invariant only"), so the smoke
bytediff's stderr capture (bd-job) is the check that no port path reaches them.

## AD-4: #276 is the warning only; the fallback is already ported

The port already runs C's fallback (`make_polyline` of the shortest path, then
`limitBoxes(…, INIT_DELTA)`, `splines-routespl.ts:517-524`); #276's claim that
it is missing is stale. The port re-scans the boxes instead of reading C's
`unbounded` flag: same result (the scan reads the boxes the last loop pass
checked), but `runLimitLoop` should return C's flag and the warning goes
before the fallback. On probe `c276-reclaim` the port's dot and xdot already
equal native; only stderr lacks the warning.

## AD-5: the `Proutespline failed` branch is ported against `routeSpline`'s `[]`

C's `Proutespline` returns -1 on a failed fit; the port's `RouteHelper.run`
drops `reallyRoute`'s failure and always returns at least `route[0]`. That is
`lib/pathplan/route.c:reallyroutespline`, the home of open #302 (comment added
at planning: <https://github.com/knowvah/dot-engine/issues/302#issuecomment-7205271602>).
This mission ports the routespl.c side against the contract "`routeSpline`
returns `[]` when C's `Proutespline` returns -1": `routeSplinesInternal`'s
existing `ps.length === 0` check gains C's `agerrorf`, and
`simpleSplineRoute` returns `null` on `[]` (C returns NULL silently). Both are
unreachable until #302 lands; tests mock `routeSpline`. `route.ts` is not in
the write-set.

## AD-6: #277 is diagnosed, not assumed to be routespl's

Planning showed `makeFlatAdjEdges` runs once in both the pack and no-pack arms,
and the no-pack controls (including tail right of head) equal native. The
divergence needs `pack` and a flat-adjacent pair with ports whose tail is right
of its head. No routespl.c function chooses a side or an orientation, so the
origin is expected upstream (`dotsplines.c:make_flat_adj_edges` or the pack
arm), but T4 must show it. If the first divergence is in a routespl.c function,
the fix joins the mission; otherwise T4 writes the artifact on #277, which stays
open, and the report lists it as unresolved.

## AD-7: #278 is re-reduced against the 16.1.2 oracle

The fixture pins a native path that 16.1.1/16.1.2 no longer take (native now
fails `init_rank` on it, with no lost edge). The full `tests/2796.dot` still
loses `3 16` natively and in the port. Re-reduce from it with a ddmin script in
the harness. Predicate, in order of preference: (a) native and port both print
exactly one `in routesplines, Pshortestpath failed` and the same single
`lost X Y edge`, native prints no `trouble in init_rank`, and the port's lost
edge goes through `makeFlatLabeledEdge` with `pn == 0`; (b) as (a) but
`init_rank` allowed (the 2796 x-aux cycle is a known divergence:
`.agent-notes/2796-ns-inputs-verification.md`). Journal which predicate held.

## AD-8: not needed (journal, no code)

- `routesplinesinit`, `routesplinesterm`: re-entrancy counter, `nedges`/`nboxes`
  totals and a timer, read only by `GV_DEBUG`, which is `GV_INFO`, which prints
  only under `Verbose` (`lib/util/debug.h:15-40`). The port has no `Verbose`
  (convention: `src/common/xlabels-place.ts:458`).
- `checkpath`'s `if (errs > 0 && Verbose)` "don't touch" dump: Verbose.
- `routesplines_`'s `GV_INFO` horizontal/vertical lines: Verbose.
- Both `cannot allocate ps` errors: allocation failure.
- The `#ifdef DEBUG` show-boxes block: debug build only.

## AD-9: `edge-route-poly.ts` is recorded, not changed

`boxesToPolygon`/`computeSpline` carry `@see routesplines_` but are the port's
own simplified fitter (no failure return, `linearBezier` fallback), reached
through `edge-route-routing.ts:193`. The inventory lists them under
`routesplines_` because of those tags. T5 measures their reach on the smoke set
and journals it; removing or re-tagging them is out of scope (a follow-up if
reached).

## Baseline (planning, `0fd71f5e`)

`npm run typecheck` exit 0; `npm test` 619 files, 15838 tests, all pass.

## Rollback

Reversible: a revert of the one squashed commit. No data, API or format change;
stderr gains lines native already prints.

## Auto-confirmed (unattended)

Planning ran `--unattended`. Phases 2, 4, 5 and 6 are auto-confirmed. Phase 3
choices taken on the planner's recommendation:

| AD | Chosen | Rejected | Evidence |
|---|---|---|---|
| 1 | print at C's site | print in caller from a descriptor | C structure; port convention (`below threshold`) |
| 2 | 340 / 374 constants | 375 / 409 (#229, 16.1.1) | native 16.1.2 prints `line 340` |
| 3 | promote the dump's walk | a second walk | `dumpEdgeNames` already ports C's loop |
| 4 | warning + C's flag | re-port the fallback | fallback present at `:517-524`; c276 output equals native |
| 5 | port against `[]`, defer route.ts to #302 | change `route.ts` here | route.c is #302's; out of the file |
| 6 | diagnose, re-home if not routespl | fix the pack arm here | origin unproven; controls equal native |
| 7 | re-reduce from full 2796 | delete the case; keep the 16.1.0 pin | full 2796 still loses `3 16` on both |
