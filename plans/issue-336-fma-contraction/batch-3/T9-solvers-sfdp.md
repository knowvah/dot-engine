<!-- SPDX-License-Identifier: EPL-2.0 -->

# T9: neato solvers, sfdp and the sparse matrices

**Ledger:** [T9.tsv](../harness/ledger/T9.tsv), 161 rows: the rest of `neatogen/`,
`sfdpgen/`, `sparse/`.

**Write-set.** `src/layout/neato/`: `circuit.ts`, `stress*.ts`, `conjgrad*.ts`,
`constrained-majorization.ts`, `kkutils.ts`, `kk.ts`, `kk-solve.ts`, `lu.ts`,
`matrix-ops*.ts`, `pca.ts`, `quad-prog-*.ts`, `sgd.ts`, `smart-ini-x.ts`,
`overlap-prism.ts`, `init.ts`; `src/layout/sfdp/*.ts`; their tests, the ledger file.

**Read-set.** The rows' C lines, [method.md](../method.md#reductions-ad-2),
`.agent-notes/fdp-fma-oracle-2026-06.md`.

**Notes**
- Most of the reductions are here, and most kernels are already fused or modelled as
  `vector`. Read each loop in `libgvplugin_neato_layout` before changing one:
  `sum += a[i] * b[i]` in `general.c:vector_product`, `SparseMatrix_multiply_dense`,
  `circuit_model`, `total_distance`, `compute_stress1`.
- `overlap-prism.ts` has its own `vectorProduct` and `totalDistance`; `sparse-solve.ts`
  has another `vectorProduct`. C has one of each, but it can be inlined with a
  different vector width per caller.
- Float rows (`f32`) use `fmaf`.
- Iterative layouts amplify one ulp. Corpus rows here are often on the accepted
  drift lists; judge them by queue rule 5's exceptions and
  [AD-5](../decisions.md#ad-5-a-site-that-moves-output-away-from-native).

**Acceptance**
- Given native's value for one input per changed function (a whole vector for a
  reduction, longer than two vector widths plus a tail), then `toBe` equal.
- Given the `mode-*`, `overlap-prism`, `overlap-scale` and `normalize` probes, then
  svg and xdot equal native.
- Given the base times, then neato and sfdp are at most 10% slower, or reported.
- Given `check-ledger.mjs T9`, then exit 0.

**Observability:** N/A. **Rollback:** Reversible.
