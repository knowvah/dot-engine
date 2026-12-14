<!-- SPDX-License-Identifier: EPL-2.0 -->

# T3: node shapes (#236)

**Ledger:** [T3.tsv](../harness/ledger/T3.tsv), 67 rows: `shapes.c` and
`geomprocs.h:interpolate_pointf`.

**Write-set.** `src/common/`: `poly-gencode.ts`, `poly-init.ts`, `poly-vertices.ts`,
`poly-shapes.ts`, `poly-shapes-util.ts`, `poly-shapes-cases.ts`, `poly-sizing.ts`,
`poly-inside.ts`, `nodeinit.ts`, `record.ts`, `compass-port.ts`,
`splines-path-shared.ts` (`closestSide` only), their tests, the ledger file.

**Read-set.** `shapes.c` at the rows' lines (carried tree), [method.md](../method.md),
#236's text (`gh issue view 236`), `docs/known-divergences.md:976-1003`.

**Notes**
- #236: `poly_gencode` computes `P.x * xsize + ND_coord(n).x` in one expression
  (rows at 3023, 3024, 3073, 3074). The port multiplies in `vertexScale` and adds
  the coordinate in the ring code and again in `renderUsershape`. Carry the scale to
  where the coordinate is added. Keep `vertexScale`'s rule that a factor within
  1e-9 of 1 counts as 1; its comment gives the reason.
- The SVG path works in y-down; see "Traps" in the method.
- `poly_init`'s vertex loop (`R.x += sidelength * cosx`) has a known native value:
  `310.29250168188713` fused, `310.29250168188707` plain (A8 in the docs).
- `round_corners` and `alloc_interpolation_points` have no port of that name: look
  in `poly-shapes*.ts`, and in `record.ts` and `gvc/device.ts` for their callers.

**Acceptance**
- Given `xsize = 7.2e25 / 54`, vertices at ±27 and `x = 1` (#236), when the ellipse
  is emitted, then `cx` is `2147483648`, as native.
- Given corpus `2781`, when rendered to svg and xdot, then node `00`'s ellipse line
  equals native's.
- Given A8's hexagon input, then the extent is `310.29250168188713`.
- Given `check-ledger.mjs T3`, then exit 0.
- Given the probes, then no job gets `lost > 0`.

**Observability:** N/A. **Rollback:** Reversible.
