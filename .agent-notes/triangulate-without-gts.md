# Triangulation without GTS (graphviz!5266 to !5269, patches 0029 to 0036)

## Observation: the sweep's triangle order depends on fused multiply-add
- **Context**: Porting the filed `delaunator.c`. `mkSurface` returns faces in the
  order of the triangulation, and `multispline` routes depend on that order.
- **Finding**: The exact tests fix which edges exist, but not the order of
  triangles: that follows the order in which the sweep inserts points, which is
  sorted by a rounded distance from a rounded circumcentre. clang on arm64 fuses
  these at `-O3`: `distance2 = fma(dx, dx, dy*dy)`; in `circumcenter_offset`
  `d_length2 = fma(dx, dx, dy*dy)`, `e_length2 = fma(ex, ex, ey*ey)`,
  `scale = 0.5 / fma(dx, ey, -(dy*ex))`, `x = fma(ey, d_length2, -(dy*e_length2)) * scale`,
  `y = fma(dx, e_length2, -(ex*d_length2)) * scale`; the radius is
  `fma(c.x, c.x, c.y*c.y)`. `hash_key` has no fused operation.
- **Impact**: `src/layout/neato/delaunator.ts` copies this placement. If the
  oracle's compiler or flags change, read it again from the disassembly.
- **Confidence**: High (read from the plugin's disassembly; 200,000 random
  cases against the C give the same faces in the same order).

## Observation: the oracle's objects are LLVM bitcode
- **Context**: Reading the rounding, and linking a harness against
  `libneatogen.a`.
- **Finding**: The carried build uses link-time optimization, so `objdump` on a
  `.o` fails. Disassemble the plugin dylib instead
  (`libgvplugin_neato_layout`). A harness must be compiled to an object first
  and linked with `-flto -Wl,-object_path_lto,<file>`; a one-step `cc a.c lib.a`
  makes clang fail with "Unexistent dir". A harness built without `-flto -O3`
  can round otherwise than the plugin.
- **Impact**: `test/triangulation/regenerate.mjs` builds its harness this way.
- **Confidence**: High

## Observation: `UG_graph` reads out of bounds for no points
- **Context**: Fuzzing the C under AddressSanitizer.
- **Finding**: `UG_graph(x, y, 0)` allocates nothing, and `freeGraph` then
  reads `graph[0]` (`lib/neatogen/delaunay.c`). No caller that passes 0 was
  found: `call_tri2` is reached with at least one node.
- **Impact**: Harness cases for `UG_graph` need at least one point. Not filed
  upstream: reachability is not established.
- **Confidence**: Medium (the read is certain, the missing caller is not)

## Observation: test fixtures need the oracle that holds the patches
- **Context**: Regenerating `test/sfdp-smoothing`, `test/topfish` and
  `test/triangulation`.
- **Finding**: Their `regenerate.mjs` read `ORACLE_GRAPHVIZ_BUILD` from
  `oracle-paths.mjs`. Until the live oracle is rebuilt with patches 0029 to
  0036, they were run against a separate build
  (`~/git/sseely/graphviz-carried-1613-gts`, plugins in `/tmp/ghl1613-gts` and
  `/tmp/ghl1613-gts-all`) by pointing `HOME` at a folder that links
  `git/sseely/graphviz-carried-1613` to it.
- **Impact**: Rebuild the live oracle with `build-carried-oracle.sh` before
  the next regeneration or sweep on this branch; the separate build can then go.
- **Confidence**: High
