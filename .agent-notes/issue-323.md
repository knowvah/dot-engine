# issue #323: audit of common/routespl.c

## Observation: the `illegal values` message carries the oracle's source line
- **Context**: porting `routesplines_`'s two `illegal values of prev %d and next %d, line %d` errors.
- **Finding**: C prints `__LINE__`, the line of the token itself: 340 (forward loop) and 374 (reverse loop) in 16.1.2's `lib/common/routespl.c`; 16.1.1 printed 375 and 409. Native prints `line 340` on `tests/2723.dot`. The port holds them as `ROUTESPL_ILLEGAL_FWD_LINE` / `ROUTESPL_ILLEGAL_REV_LINE` in `src/common/splines-constants.ts`.
- **Impact**: the constants move whenever the oracle's routespl.c gains or loses a line above them. After an oracle bump run `grep -n __LINE__ lib/common/routespl.c` and check `flat-2723.test.ts`.
- **Also** (#318 T6): `mincross.c:install_in_rank` prints `__LINE__` 1141, 1162, 1167 and 1173 in 16.1.2 (`INSTALL_IN_RANK_LINE` in `src/layout/dot/mincross-build.ts`, tested in `mincross-build.branch.test.ts`); re-check with `grep -n __LINE__ lib/dotgen/mincross.c` after an oracle bump.
- **Confidence**: High

## Observation: `routeSpline` cannot report a failed fit, so two routespl.c branches are unreachable
- **Context**: porting `Proutespline failed` and `simpleSplineRoute`'s NULL return.
- **Finding**: `src/pathplan/route.ts` never returns `[]`; C's `Proutespline` returns -1 (#302). The routespl side is ported against "`[]` means -1" and tested with `routeSpline` mocked. The native reach is `tests/2746.dot` (quarantined): native prints `Error: in routesplines, Proutespline failed` then `Error: lost 00 1 edge`; the port throws `TypeError` at `route.ts:45` via `reallyRoute`.
- **Impact**: 2746 is the probe for #302. When `route.ts` signals the failure its stderr should equal native's without further work in routespl.
- **Confidence**: High

## Observation: a pack component has no `gvc` in the port (#277)
- **Context**: diagnosing `digraph { pack=true; {rank=same; a; b} a:s -> b:n; c -> d }` with an instrumented native build.
- **Finding**: C's `initSubg` (`lib/dotgen/dotinit.c:313`) copies `GD_gvc`; the port's (`src/layout/dot/pack-components.ts`) does not. `make_flat_adj_edges` hands the component's `gvc` to the aux graph, so the port's aux nodes skip shape and port sizing (`nodeinit.ts:layoutMeasurer` reads `g.root.info.gvc`). First differing value: aux node `b` after `dot_position`, native `coord=(0,117) lw=18 rw=18 ht=54`, port `coord=(0,90) lw=27 rw=27 ht=36`. Adding `sg.info.gvc = root.info.gvc` in a scratch copy made dot and xdot byte-equal to native. C also copies `GD_charset` and `GD_fontnames` there; not checked on the port.
- **Impact**: any packed component that routes a flat-adjacent group through the aux graph. Another case of the class in `flat-dotroot-pack.md`. Not fixed by #323 (origin outside routespl.c); the artifact is on #277 and in `plans/issue-323-routespl-audit/harness/t4/`.
- **Confidence**: High (both sides instrumented; counterfactual run)

## Observation: the oracle's `fmin`/`fmax` are `fminnm`/`fmaxnm`, and its asserts are compiled out
- **Context**: `checkpath`'s clamp and `overlap`.
- **Finding**: disassembling the carried oracle's `libgvc` shows clang emits `fmaxnm`/`fminnm` for `fmax`/`fmin` in `routesplines_` (checkpath inlined) and `limitBoxes`: a NaN operand yields the other operand, and -0 orders below +0 whichever comes first. `Math.max`/`Math.min` get the zeros right and NaN wrong; `a > b ? a : b` gets neither. `src/common/libm-fminmax.ts` has the oracle's behaviour. The oracle is a Release build with `-DNDEBUG`, so `assert` lines do not guard anything: `overlap`'s last return is reached with a NaN interval end.
- **Impact**: port `fmin`/`fmax` with `libm-fminmax.ts`; read an `assert` as absent. `emit-bb.ts` and `quad-prog-solve.ts` have older comparison-based helpers (#329).
- **Confidence**: High for the two functions disassembled; not checked elsewhere

## Observation: `bend` and the multi-edge spread follow the object code, not the source text
- **Context**: `splines=curved` and neato multi-edge probes whose control coordinate cancels to zero.
- **Finding**: in `_makeStraightEdges` (`bend` inlined) `midpt - v / magV * r` is one fused multiply-subtract per coordinate, `DIST` is `sqrt(fma(dx, dx, dy * dy))`, and `hypot` is the host libm's (`libmHypot`; `Math.hypot(63, 216)` is one ulp off). Native prints the residue (`8.7431e-15`) where an unfused port prints `0`. C also fuses `APPROXEQPT`'s `DIST2` there; `approxEqPt` does not, and no input was found where it matters.
- **Impact**: a printed `0` against a native `e-15` in a straight or curved edge is an arithmetic-form difference: disassemble before reading the source.
- **Confidence**: High (four probes pinned to native; each expression reverted alone breaks its probe)

## Observation: native `splines=curved` loses an edge on two opposing flat edges
- **Context**: probing `makeStraightEdges`' dot caller.
- **Finding**: `digraph { splines=curved; {rank=same; a; c} c -> a; a -> c }` gives `Error: lost c a edge`, exit 1, on the carried 16.1.2 oracle; the port routes both. Native loses the edge exactly when the reverse edge was created first (eight probes). The port's `routeCurvedGroup` builds its edge list differently from `dot_splines_` (#326).
- **Impact**: do not take a curved flat pair as a clean probe; check native's exit status first.
- **Confidence**: High for the symptom; the cause is read from the C, not traced

## Observation: the 2796 x-aux note is out of date
- **Context**: re-reducing the 2796 lost labelled flat edge fixture (#278).
- **Finding**: `.agent-notes/2796-ns-inputs-verification.md` records the port's x-aux graph as acyclic. A count in a scratch copy now shows the port leaves the same 91 nodes unscanned as native on 2796 (11 on the old reduction): the graphs agree, and what the port lacks is `lib/common/ns.c:init_rank`'s `trouble in init_rank` message and node list (a row of #318).
- **Impact**: do not look for a `make_lrvn` length difference on 2796; port the message.
- **Confidence**: Medium (one agent's count; not repeated)

## Observation: ddmin on a native predicate is not monotone, and a random subset can remove a second failure
- **Context**: `plans/issue-323-routespl-audit/harness/ddmin.mjs`, predicate "one routing failure, one lost edge, no `init_rank`".
- **Finding**: ddmin from the full `tests/2796.dot` found nothing under that predicate, because every candidate kept `init_rank`. 1 of 1500 random statement subsets had no `init_rank` and still lost labelled flat edges; ddmin from it reached 96 units, and a second pass 55. The script repeats until a pass drops nothing.
- **Impact**: when ddmin cannot leave a compound failure, sample random subsets for one that has only the wanted failure, then minimise; always re-run ddmin on its own result.
- **Confidence**: High

## Observation: harness facts
- **Context**: this mission's probes and builds.
- **Finding**:
  - `plans/issue-323-routespl-audit/harness/compare.mjs` runs `-Kdot` only and captures agerr and `console.error`; the port prints pathplan's `triangulation failed` lines through `console.warn`, so an input with them reads `errEq DIFF` there even when the lines match.
  - A copied CMake build directory keeps absolute paths to the tree it was configured in: building in the copy writes into the original. For an instrumented native, copy the source without `build/` and configure a fresh build directory.
  - neato moves some pinned nodes (`pos="x,y!"`) by one float32 ulp (0.375 in comes back as 27.000002 pt), natively and in the port. Screen pinned probes for exact positions first.
  - The complexity hook blocks any edit that leaves a file over 500 lines, including a file already over it: growing `splines-routespl.ts` (551 lines) meant moving checkpath to `splines-routespl-check.ts`.
- **Impact**: saves a wrong reading of a harness table, and a write into a read-only tree.
- **Confidence**: High
