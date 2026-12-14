# issue-336 mission (fma contraction, fmin/fmax): observations (2026-12-13)

## Observation: the contracted sites can be listed, so do not search for them by hand
- **Context**: deciding where the port needs `fma()` (`src/common/fma.ts`).
- **Finding**: `plans/issue-336-fma-contraction/harness/fma-sites.py <workdir>` recompiles the
  carried C sources with the build's own flags and prints every `llvm.fmuladd`, `minnum` and
  `maxnum` with its C file, function and line. One ledger row per site, with what the port does
  there, is in `harness/ledger/`; `check-ledger.mjs` (run it from the repository root) fails on a
  row with no decision or with a port symbol that is gone.
- **Impact**: after an oracle upgrade, run the lister again and compare it with the ledger by
  `harness/compare-sites.mjs` (`check-ledger.mjs` reads only the ledger, so it cannot see a site
  that was added). New rows are the only places to look at; the steps are in the plan's method.md.
- **Confidence**: High

## Observation: a fused site in the IR is not always fused in the binary
- **Context**: sums such as `sum += a[i] * b[i]`.
- **Finding**: LLVM may compute a main loop of 2, 4 or 8 unfused products added in order, and fuse
  only the tail. The width differs per function and per inlined copy: `distance` is eight wide,
  `desiredWeightedPosition` four, and `vector_product` is eight wide or fused depending on the
  caller. With 2 or 3 dimensions the eight-wide loops never run, so every term is fused.
- **Impact**: read the linked dylib for a reduction (`otool -tV`), not the IR. The models are
  `src/common/square-sum.ts` and the width argument of `vectorProduct` in
  `src/layout/sfdp/sparse-solve.ts`.
- **Confidence**: High (disassembly, and values compared for 2 to 10 dimensions)

## Observation: clang contracts at -O0 too, so a C harness changes its own inputs
- **Context**: pinning port functions on C values with a small test program.
- **Finding**: `.2 + R() * .3` in the harness is one `fmadd` even at `-O0`. The same line in
  JavaScript rounds twice, so the two sides start from different inputs and look like a port bug.
- **Impact**: build the harness file with `-ffp-contract=off` and link it to the oracle's
  libraries, or write the inputs out as hex floats.
- **Confidence**: High

## Observation: the row order of a GTS proximity graph depends on heap addresses
- **Context**: pinning `remove_overlap` (prism) on the linked oracle.
- **Finding**: from four nodes on, the edges of a row come in another order than the port's (native
  `0,1,3`, port `1,3,0`), so the sums differ in the last bit whatever the rounding. Two nodes have
  one order and equal native for all nine seeds tried.
- **Impact**: a last-bit difference in prism with four or more nodes is not evidence against a fused
  site.
- **Confidence**: High

## Observation: `fmin` and `fmax` return the other operand for a NaN
- **Context**: `src/common/libm-fminmax.ts` against `Math.min` / `Math.max`.
- **Finding**: `epsilon=0` with `mode=sgd` reaches `fmin(NaN, 1)`, which is 1 in C; `Math.min` gave
  NaN positions. C's `MIN` / `MAX` macros are comparisons and behave differently again.
- **Impact**: use the helper where C calls `fmin` / `fmax`, and a comparison where C has a macro.
- **Confidence**: High

## Observation: attribute readers often use `parseFloat` where C scans
- **Context**: functions of this mission that read `epsilon`, `Damping`, `sep`, `ranksep`, `area`.
- **Finding**: C uses `atof`, `sscanf` or `strtod` there: hex numbers, `inf`, `nan`, a number followed
  by other text, and no lower bound. `src/common/scan-doubles.ts` has `scanDoubles`, `atof` and
  `getDouble` for that. `lateDouble`, `angleSet`, `init_gvc` and the node `margin` still differ
  (#390, #319, #322).
- **Impact**: check the C reader before trusting a `parseFloat` in the port.
- **Confidence**: High

## Observation: smoke bytediff does not see last-bit changes
- **Context**: gate 5 compared base and head over 1960 renders and found no difference.
- **Finding**: svg, xdot, json and plain print two decimals or `%.5g`, so a one-ulp change shows only
  when a value sits on a rounding boundary or a test inside the layout changes its answer.
- **Impact**: a fused site needs a unit test on the raw double. The test inputs here were found by
  searching for values where one rounding and two differ.
- **Confidence**: High

## Observation: dead test-only code in `src/layout/neato/init.ts`
- **Context**: checking the rows of `stuff.c` and `neatoinit.c`.
- **Finding**: `buildVtxData`, `addGraphEdges`, `addEdgeToVtx`, `edgeWeight` and `initVtxEntries` are
  called only from tests; the live versions are in other files.
- **Impact**: candidates for a cleanup change.
- **Confidence**: Medium (checked with `grep`, not with the bundle)

## Observation: two native runs do not show that native is repeatable
- **Context**: gate 6 scored the twopi "arrows family" although native varies on it.
- **Finding**: native draws `Z->I` and `i->Z` in two or three ways, and the rarer ones come in up to a
  quarter of the runs. Two runs agree more often than not, and the next pair may agree on the other
  drawing. Forty runs showed it at once (#391).
- **Impact**: when a twopi, neato or sfdp edge that passes exactly through a node changes, run
  native many times before calling it a regression. To tell the arithmetic from the platform's
  libm, put native's `cos` and `sin` values into a copy of the bundle.
- **Confidence**: High (40 runs on each of 8 files)

## Observation: an interposer reads the oracle's intermediate values without a rebuild
- **Context**: comparing the node positions that enter spline routing.
- **Finding**: the oracle's `dot` loads a `DYLD_INSERT_LIBRARIES` library whose `__interpose` section
  replaces calls between libraries: `Pobsopen`, `Pobspath`, `Proutespline`, `gts_vertex_new`, `cos`,
  `sin`. Link the library against the build's `libpathplan.4.dylib` and Homebrew's `libgts`, or
  loading aborts. Calls inside one library cannot be replaced this way.
- **Impact**: quicker than an instrumented copy of the build when the value crosses a library border.
  The library used here was scratch and is not in git, like `time.mjs`, which made the journal's
  timings (CPU time, fastest of 60 renders of `1332`, each bundle loaded first in turn).
- **Confidence**: High

## Observation: the cost of `fma` decides fdp's speed
- **Context**: graphs with about 1000 nodes hit the bytediff's 120 s cap under fdp after #336.
- **Finding**: `fma` is the largest single cost of fdp's force loop. #336's first exact version
  doubled fdp's time on `xx.gv`, `b29.gv`, `b103.gv` and `root.gv`; `1332`, the only graph the
  mission timed, did not show it.
- **Impact**: after a change to `src/common/fma.ts`, time `xx.gv` and `b29.gv` under fdp and `4elt`
  under twopi against the base, not only `1332`.
- **Confidence**: High
