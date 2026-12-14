<!-- SPDX-License-Identifier: EPL-2.0 -->

# T5: self-edges, tapered edges, midpoints, label placement

**Ledger:** [T5.tsv](../harness/ledger/T5.tsv), 81 rows: `splines.c` (except
`clip_and_install`), `taper.c`, `utils.c`, `routespl.c`, `label/xlabels.c`,
`label/rectangle.c`.

**Write-set.** `src/common/`: `splines-selfedge.ts`, `taper.ts`, `bezier.ts`,
`spline-midpoint.ts`, `xlabels-place.ts`, `splines-routespl.ts`,
`splines-routespl-check.ts`; `src/layout/dot/splines-label.ts`,
`src/layout/dot/straight-edges.ts`, `src/label/*.ts`, `src/render/svg-gradient.ts`,
`src/layout/dot/compound-geom.ts` and `compound-clip.ts` (`subdivideBezier`),
`src/gvc/anchor.ts` (`bezierHalf`), their tests, the ledger file.

**Read-set.** The rows' C lines, [method.md](../method.md),
`.agent-notes/bezier-inventory.md` (every Bezier evaluation in the port, and the
neighbouring expressions it found unfused).

**Notes**
- `splines-routespl.ts`, `bezier.ts` and `spline-midpoint.ts` are mostly done:
  check the operand order and mark `already`.
- `taper.c:mymod` is `original - mod * floor(original / mod)`: one `fms`.
- `get_gradient_points`'s products with `cos`/`sin` inherit the libm difference;
  only the fusion is in scope.

**Acceptance**
- Given native's value for one input per changed function, then `toBe` equal.
- Given `probes/edges.gv` (tapered, self-loop, xlabel, port labels) and
  `probes/html.gv`, then svg and xdot equal native.
- Given `check-ledger.mjs T5`, then exit 0.

**Observability:** N/A. **Rollback:** Reversible.
