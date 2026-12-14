<!-- SPDX-License-Identifier: EPL-2.0 -->

# T4: arrowheads and edge clipping

**Ledger:** [T4.tsv](../harness/ledger/T4.tsv), 56 rows: `arrows.c`, `geom.c`,
`splines.c:clip_and_install`.

**Write-set.** `src/common/arrows*.ts`, `emit-bb.ts` (`arrowBb`), `splines-clip.ts`,
`splines-geom.ts`, `src/layout/dot/` `edge-route-clip.ts`, `edge-route-arrow.ts`,
`compound*.ts`, `src/layout/neato/multispline.ts` (`raySegIntersect` only),
`src/common/bezier-arrows.ts`, their tests, the ledger file.

**Read-set.** The rows' C lines, [method.md](../method.md),
`src/common/arrows-curve-fusion.test.ts` (the test pattern to follow).

**Notes**
- `miter_shape` is ported several times (`arrows-geometry.ts`, `arrows-miter.ts`,
  `arrows-shapes-util.ts`). Fix every copy that has callers; remove one with none.
- `arrowEndClip`/`arrowStartClip`/`arrowOrthoClip` use `DIST`, which is
  `sqrt(DIST2)`: the fused form is `Math.sqrt(fma(dx, dx, dy * dy))`.
- `arrows.c:inside` is the clip predicate passed to `bezier_clip`; the port may
  have it as a closure.
- `arrow_length_*`: `x / 2` is a division, not a product; the fused product is the
  `lenfact * arrowsize * ARROW_LENGTH` chain's last multiplication.

**Acceptance**
- Given native's values for one input per changed function where fused and plain
  differ, when the port function runs, then `toBe` equal.
- Given `probes/arrows.gv` and `probes/edges.gv`, then svg and xdot equal native.
- Given `check-ledger.mjs T4`, then exit 0.

**Observability:** N/A. **Rollback:** Reversible.
