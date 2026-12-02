# T5: audit the rest of routespl.c

## Task

For every function of `~/git/graphviz-16.1.2/lib/common/routespl.c` not settled
by T1–T3, read C against the port and journal one verdict (queue rules,
file-audit step 2): **ported here** (with its `@see`), **already ported under
another name** (add the `@see`, no behaviour change), or **not needed** (why).
Inventory rows: `~/git/knowvah/dot-engine/plans/function-inventory/functions.tsv`
(read-only), `file == lib/common/routespl.c`.

Planning verdicts to confirm or correct (AD-8, AD-9):

| C function | Port | Planning verdict |
|---|---|---|
| `simpleSplineRoute` | `splines-flat-labeled.ts:simpleSplineRoute` | ported; NULL branch T3; `cannot allocate ps` not needed |
| `routesplinesinit`, `routesplinesterm` | — | not needed (Verbose-only counters and timer) |
| `limitBoxes` | `splines-routespl.ts:limitBoxes` | ported; C `fmin`/`fmax`, port `<`/`>`: equal for a NaN sample (both keep the box value); signed zero untested: say so |
| `routesplines`, `routepolylines` | `routeSplines`, `routePolylines` | ported |
| `overlap` | `overlap` | ported (C's `assert` is a debug check) |
| `checkpath` | `checkPath` | ported; Verbose dump not needed; errors T1 |
| `printpath` | `printPath` | ported (#151) |
| `get_centroid` … `bend` | `src/layout/dot/straight-edges.ts` | tagged; read each branch |
| `nodes_delete` | — | memory |
| `makeStraightEdge` | `src/layout/neato/splines.ts:737` (tagged by line) | read; tag by name |
| `makeStraightEdges` | `straight-edges.ts` (tagged by line) | read; tag by name |

For the straight-edge group (`get_centroid` … `makeStraightEdges`, C
`:742-1002`): compare every branch. A difference found: probe it (inputs with
`splines=curved` or concentrated multi-edges reach these), port it with a test
equal to native if it fits the write-set and the session, else file per the
queue rules (`C: lib/common/routespl.c:<function>` follow-up, or a checklist
line on #323).

Also measure the reach of the port's own fitter (AD-9): count calls of
`computeSpline` (`edge-route-routing.ts:193`) over the smoke ids, with a
temporary counter in a `$TMPDIR` copy of the tree. Journal the count; if
non-zero, file a `follow-up` ("port-only fitter reached; no C counterpart").

## Write-set

`src/layout/dot/straight-edges.ts`, `src/layout/neato/splines.ts`,
`src/common/splines-routespl.ts` (`@see` tags only after T3), tests beside a
changed file, `plans/issue-323-routespl-audit/decision-journal.md`.

## Read-set

- `~/git/graphviz-16.1.2/lib/common/routespl.c:135-256, 561-1002`
- `src/layout/dot/straight-edges.ts`, `src/layout/neato/splines.ts:700-760`
- `src/layout/dot/edge-route-routing.ts:170-200`, `edge-route-poly.ts`

## Acceptance

- Given the inventory rows for routespl.c, then the mission journal has one
  verdict per function (21 rows, `nodes_delete` included).
- Given any behaviour change, then a test pins native's output for an input
  that reaches it.
- Given no behaviour change, then the commit is tags and journal only.

## Observability / rollback

N/A. Reversible.

## Commit

`docs(T5): journal a verdict for every routespl.c function` (or `fix(T5): …`
if a branch was ported).
