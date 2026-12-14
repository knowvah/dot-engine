<!-- SPDX-License-Identifier: EPL-2.0 -->

# T7: dot, ortho, pathplan

**Ledger:** [T7.tsv](../harness/ledger/T7.tsv), 118 rows: `dotgen/*`, `ortho/*`,
`pathplan/*`.

**Write-set.** `src/layout/dot/`: `splines*.ts`, `edge-route*.ts`, `sameport.ts`,
`mincross-order.ts`, `position-ycoords.ts`, `position-cluster.ts`,
`position-bbox.ts`, `aspect.ts`; `src/ortho/*.ts`; `src/pathplan/*.ts`; their
tests, the ledger file.

**Read-set.** The rows' C lines, [method.md](../method.md),
`.agent-notes/pathplan-fma-contraction-map.md` (route.c and solvers.c are done and
verified there: mark `already` after a check of each row).

**Notes**
- `makeSimpleFlat`, `make_flat_edge`, `make_flat_bottom_edges`:
  `2 * a + b` is `exact` (AD-4).
- `visibility.c:area2`/`wind`/`dist2` decide signs near zero, and `wind` compares
  with a tolerance. `triang.ts:ccw` shows a fast path that stays cheap.
- `trapezoid.c:cross` and `add_segment` steer ortho's tie breaks: run `ortho.gv`,
  `orthoradius.gv` and the corpus ortho jobs after the change.
- `mincross.c:medians` is hot; time `1332` before and after.
- `ortho.c:emitEdge`/`emitGraph` are debug output: `no-port`.

**Acceptance**
- Given native's value for one input per changed function, then `toBe` equal.
- Given the probes `flat`, `flatpoly`, `samehead`, `ortho`, `orthoradius`, then svg
  and xdot equal native.
- Given the base time of `1332`, then the head is at most 10% slower, or the report
  says by how much and which site costs it.
- Given `check-ledger.mjs T7`, then exit 0.

**Observability:** N/A. **Rollback:** Reversible.
