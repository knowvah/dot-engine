<!-- SPDX-License-Identifier: EPL-2.0 -->

# T8: normalize, overlap removal and neato splines (#213)

**Ledger:** [T8.tsv](../harness/ledger/T8.tsv), 104 rows: `neatogen/` `adjust.c`,
`constraint.c`, `poly.c`, `legal.c`, `geometry.c`, `edges.c`, `hedges.c`,
`delaunay.c`, `multispline.c`, `neatosplines.c`, and `vpsc/block.cpp`.

**Write-set.** `src/layout/fdp/normalize.ts`; `src/layout/neato/`: `adjust-info.ts`,
`constraint-adjust.ts`, `sc-adjust.ts`, `sep-factor.ts`, `fdp-adjust.ts`, `poly.ts`,
`legal.ts`, `multispline*.ts`, `splines.ts`, `init.ts`; `src/layout/sfdp/init.ts`
(`getSizes`); `src/vpsc/*.ts`; their tests, the ledger file.

**Read-set.** The rows' C lines, [method.md](../method.md), #213's text with the
disassembly (`gh issue view 213`).

**Notes**
- #213, `rotateAll`: `x * cosv - y * sinv + ox` is
  `fma(x, cosv, -(y * sinv)) + ox`, and `x * sinv + y * cosv + oy` is
  `fma(x, sinv, y * cosv) + oy`.
- `edges.c`, `hedges.c`, and most of `delaunay.c` serve Voronoi overlap removal and
  the non-GTS path, which the port rejects or lacks: expect `no-port`. Say which
  entry point is missing in the note.
- `poly.ts` and `legal.ts` decide sign tests; a fused cross product of equal points
  is not always 0. That is native's behaviour.
- `poly.c:bbox` and `multispline.c:bbox` share one port.

**Acceptance**
- Given traced positions with `normalize` set, when `normalizeG` runs on an input
  where the forms differ, then both coordinates equal native's with `toBe`.
- Given `probes/normalize.gv` under neato, fdp, sfdp and twopi, then svg and xdot
  equal native.
- Given the `overlap-*` probes, then svg and xdot equal native.
- Given `check-ledger.mjs T8`, then exit 0.

**Observability:** N/A. **Rollback:** Reversible.
