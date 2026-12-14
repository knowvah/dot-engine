<!-- SPDX-License-Identifier: EPL-2.0 -->

# T6: page setup, multicolour fills, colours, html tables, and `wedged`

**Ledger:** [T6.tsv](../harness/ledger/T6.tsv), 97 rows: `emit.c`, `ellipse.c`,
`colxlate.c`, `htmltable.c`, `geomprocs.h:expandbp`/`expandbbf`, `plugin/core/*`.

**Write-set.** `src/common/`: `ellipse-wedge.ts`, `color.ts`, `edge-offset.ts`,
`compute-bb.ts`, `htmltable*.ts`, `emit-bb.ts`; `src/render/`: `svg-multicolor.ts`,
`svg-edge-split.ts`, `svg-edge-ortho-radius.ts`, `svg-edge-arrows.ts`,
`svg-helpers.ts`, `svg-parallel-edge.ts`, `wedged-divergence.test.ts`, `dot.ts` and
`dot/xdot-ops.ts` (gradient stops); `src/gvc/viewport.ts`, `anchor.ts`;
`src/layout/pack/index.ts` (`expandBounds`); their tests, the ledger file.

**Read-set.** The rows' C lines, [method.md](../method.md),
[AD-6](../decisions.md#ad-6-the-wedged-fill-defects-are-fixed-in-t6),
`ellipse.c:200-320`, `emit.c:540-600`.

**Steps for `wedged`** (do this first; it is a defect, so state the mechanism)
1. Replace `svg-multicolor.ts`'s private copy of `ellipticWedge` (and its
   `numSubdivisions`, `estimateError`, coefficient tables) with
   `common/ellipse-wedge.ts:ellipticWedge`. Move its branch tests over.
2. Find why xdot wedges are mirrored in y while svg ones are not: `wedgedEllipse`
   negates `ctrY` and the result for the svg frame. Compare with how `stripedBox`
   serves both renderers, whose xdot equals native. Journal origin and chain.
   If the fix needs a renderer file outside the write-set, stop rule 1 applies to
   this point only: file it and go on.
3. Replace `wedged-divergence.test.ts` with a test against native's numbers (55
   coordinate pairs for the three-colour case, and the first wedge's points).
4. Then fuse the rows in `ellipse-wedge.ts`.

**Notes**
- `gvrender_core_pic`, `_pov` and `_tk` rows: `no-port` if the port lacks them.
- `emit_edge_graphics`: the rows are in the multicolour and tapered branches.
- `colxlate.c` `fmin`/`fmax` rows clamp parsed numbers; NaN input is reachable
  from text such as `"nan 1 1"`. Check native on it.

**Acceptance**
- Given `probes/wedged.gv`, when rendered by dot and patchwork, then svg and xdot
  equal native (`head=0`).
- Given the other probes, then they still equal native.
- Given native's value for one input per changed function, then `toBe` equal.
- Given `check-ledger.mjs T6`, then exit 0.

**Observability:** N/A. **Rollback:** Reversible.
