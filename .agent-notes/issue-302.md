# issue-302: `reallyroutespline` fails when no split point is found

## Observation: one library of the oracle can be swapped without rebuilding it
- **Context**: tracing `Proutespline` on `tests/2746.dot`, then needing native stderr for a
  `Proutespline` failure under neato, which no known input produces.
- **Finding**: the carried `dot` links `libgvc`, and `libgvc` links `@rpath/libpathplan.4.dylib`.
  A libpathplan built from an rsync of `lib/pathplan` with the flags in
  `build/lib/pathplan/CMakeFiles/pathplan.dir/flags.make` and `link.txt` (`-O3 -DNDEBUG -std=gnu17
  -flto=thin -arch arm64 -fPIC`, linked against `build/lib/util/libutil.a`) is picked up by the
  unmodified `dot` and plugins with `DYLD_LIBRARY_PATH=<dir>` set on the command itself. It builds in
  seconds, and without the injected env var its output is byte-equal to the oracle's. Under `lldb`
  the variable has to go through `settings set target.env-vars`; the shell's copy is dropped.
- **Impact**: (a) `fprintf("%a")` tracing of one library needs no full-tree build; (b) **fault
  injection**: `if (getenv("X")) return -1;` at the top of a function gives native's real stderr for
  a failure path no input reaches, so a mocked port test can still carry native's expectations
  (`plans/issue-302-routespline-fail/harness/t2/route-fail-inject.patch`). `__FILE__` in messages
  differs from the oracle's (`lib/pathplan/shortest.c:182:` against the oracle's doubled path).
- **Confidence**: High

## Observation: a two-point `reallyroutespline` leaf fails only by rounding
- **Context**: building unit inputs for `routeSpline`'s `[]`.
- **Finding**: with two points the max-deviation loop is empty, so the leaf fails exactly when its
  first `splinefits` pass returns 0, which needs `dist_n(sps) < dist_n(inps) - EPSILON1`
  (route.c:239). For two points that is mathematically impossible (the control polygon is never
  shorter than the chord); it happens when one ulp of the length exceeds 1e-3 and the sum rounds
  down, e.g. at 2^89 in `2746`. The forced fit (`a < 0.005`, route.c:256) is never tried, because the
  shortcut test comes first. With zero end slopes on both ends `sps` is `p0, p0, p1, p1` and the two
  lengths are equal, so such a leaf cannot fail; at least one slope must be non-zero (a split vector).
- **Impact**: a failing input needs coordinates above about 2^43 and a three-point route; `2746`'s
  route reversed fails in its second half, after the first half appended points.
- **Confidence**: High

## Observation: `vi.restoreAllMocks()` leaves a `mockImplementation` on `vi.fn(orig)`
- **Context**: `multispline.warn.test.ts` mocks `routeSpline` with `vi.fn(orig.routeSpline)` and
  sets `mockImplementation` per test.
- **Finding**: with vitest 4 the forced implementation survived `vi.restoreAllMocks()` into the next
  test. `vi.mocked(routeSpline).mockReset()` puts back the implementation `vi.fn` was created with.
  The file never noticed, since no unmocked test ran after a mocked one.
- **Impact**: reset module-level `vi.fn` mocks explicitly; a control placed after a mocked test
  shows the leak.
- **Confidence**: High

## Observation: `CORRIDOR('', n)` in `multispline.warn.test.ts` never reached genroute's member `Proutespline`
- **Context**: adding the `[]` case for genroute's site 5.
- **Finding**: with two or more parallel edges that fixture prints `source point not in any
  triangle` and the warning with nothing mocked, natively and in the port: a `Pshortestpath`
  failure. The old "site 5" test passed for that reason. `PAIR` (`harness/t2/pair4.dot`) does
  reach it: uninjected native fails member 1 at `Pshortestpath`, injected native fails member 0
  at `Proutespline`.
- **Impact**: to claim a site is reached, show the fixture is silent without the mock.
- **Confidence**: High

## Observation: upstream `genroute` double frees on its single-corridor failure path
- **Context**: injected `Proutespline` failure on three parallel edges with `concentrate=true`.
- **Finding**: `poly = trip->poly` (multispline.c:712), then `goto finish` → `free(poly.ps)`
  (:795); native traps in `free` after printing the warning. Filed as #351 (`follow-up`).
- **Impact**: native's stderr after that warning cannot be captured for that fixture; the port
  test compares only the warning there.
- **Confidence**: High (lldb stop in `libsystem_malloc`; the cause is read from the source)

## Observation: `render-one-map.ts` renders twice, so its stderr is doubled
- **Context**: comparing port stderr with native per format.
- **Finding**: the map worker renders cmapx and then imap in one process; every diagnostic appears
  twice. Native is run once per format.
- **Impact**: a stderr comparison through that worker must expect native's lines twice.
- **Confidence**: High

## Observation: C's `-Tplain` writes a bare ` solid black` line for an edge with no spline
- **Context**: review of #302, adding emitter checks for a neato edge whose `makeSpline` failed.
- **Finding**: `write_plain` (`lib/common/output.c:190-215`) prints `edge t h n points` only inside
  `if (ED_spl(e))`, but prints the edge's style and colour for every edge, so an unrouted edge with
  no label gives the line ` solid black` (leading space, no `edge` keyword). The port does the same.
  `attach_attrs` (`output.c:358`) skips `pos` for such an edge, so `-Tdot`/`-Txdot` show a bare
  `a -- b;`. Native 16.1.2 writes no document after the layout error (#299), so these are 16.1.1's
  outputs, checked by `src/layout/neato/splines-makespline-fail.test.ts`.
- **Impact**: a consumer of `plain` output that splits on the first token sees an empty first field
  for a lost edge.
- **Confidence**: High (read from the source; the port's output observed)

## Observation: `test/golden/gates.sh` Gate 4 caps `src/layout/neato/splines.ts` at 1012 lines
- **Context**: review fixes added comment lines to `splines.ts`.
- **Finding**: the file sits exactly at its ratchet (`test/golden/line-limit-baseline.txt`); any
  added line fails Gate 4. The review's Note went into the existing `tryRouteSpline` docblock.
- **Impact**: changes to that file must be line-neutral, or split the file first.
- **Confidence**: High
