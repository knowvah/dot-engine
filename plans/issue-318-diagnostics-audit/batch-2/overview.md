# Batch 2: port the diagnostics, one C-file group per task

Five independent tasks with disjoint write-sets, after T1 (every new literal
must pass T1's newline test). Run inline, in order T2..T6; they do not depend
on each other. Each task, for each in-scope site of its C files:

1. Read the C function top to bottom against the port symbol; port the message
   with C's text (trailing `\n` dropped, AD-6) at C's position in the control
   flow, and any branch of that function the port lacks (AD-5).
2. Add `@see lib/<dir>/<file>.c:<function>` to the port symbol if missing, so
   T7's registry row links.
3. Add a test that captures stderr through `agseterrf` and compares it with
   the native file in [../harness/native/](../harness/native/) (or, for a site
   no input reaches, with C's text and a journaled reason).
4. Journal one verdict per C function touched: ported here (with `@see`),
   already ported (name), or not needed (reason).

Stderr comparison helper: if no shared one exists, add one under
`test/helpers/` (every task may write it; first writer creates it, journal it).

| ID | Description | Agent | Writes | Depends On | Done |
|---|---|---|---|---|---|
| T2 | `dotgen/compound.c`: getCluster, makeCompoundEdge, boxIntersectf (#217, #285) | inline | `src/layout/dot/compound.ts`, `compound-clip.ts`, `compound-geom.ts`, their tests | T1 | [x] |
| T3 | `common/shapes.c` + `dotgen/cluster.c`: unrecognized, compass points, record_init, poly_init size, mark_clusters name (#216, #269, #225) | inline | `src/common/compass-port.ts`, `record-port.ts`, `record.ts`, `nodeinit.ts`, `src/layout/dot/cluster.ts`, their tests | T1 | [x] |
| T4 | `common/postproc.c` addXLabels + `neatogen/neatosplines.c` spline_edges_ / spline_edges0 + AD-4 catches (#243, #245) | inline | `src/common/xlabels-place.ts`, `src/layout/neato/splines.ts`, `multispline.ts`, their tests | T1 | [x] |
| T5 | fdp `utils.c` checkCompound, `fdpgen/layout.c` deriveGraph + coords; `neatoinit.c` user_pos and `-n` sites (#255, #256, #270) | inline | `src/layout/fdp/cluster-edges.ts`, `derive.ts`, `src/layout/neato/init-dim.ts`, their tests | T1 | [x] |
| T6 | `common/ns.c` init_rank + invariants; `dotgen/mincross.c` install_in_rank + removing empty cluster | inline | `src/layout/dot/ns.ts`, `mincross-build.ts`, `mincross.ts`, their tests, `.agent-notes/issue-323.md` (line numbers) | T1 | [x] |

Commits: `fix(T2): …` … `fix(T6): …`, one per task.
