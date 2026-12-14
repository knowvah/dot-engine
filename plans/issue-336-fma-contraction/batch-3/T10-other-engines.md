<!-- SPDX-License-Identifier: EPL-2.0 -->

# T10: circo, fdp, pack, patchwork, twopi

**Ledger:** [T10.tsv](../harness/ledger/T10.tsv), 81 rows: `circogen/`, `fdpgen/`,
`pack/`, `patchwork/`, `twopigen/`.

**Write-set.** `src/layout/circo/*.ts`, `src/layout/fdp/*.ts` (not `normalize.ts`),
`src/layout/pack/*.ts`, `src/layout/patchwork/*.ts`, `src/layout/twopi/circle.ts`,
their tests, the ledger file.

**Read-set.** The rows' C lines, [method.md](../method.md),
`.agent-notes/fdp-fma-oracle-2026-06.md`, `.agent-notes/issue-142.md`.

**Notes**
- circo and fdp's `tlayout`/`xlayout` are done: check and mark `already`.
  `updatePos` shows no fused call in the port; look for it in an inlined helper.
- `makeClustObs` has no port of that name; find fdp's cluster obstacle code or mark
  `no-port`.
- `pack.c:computeStep` has two ports (`poly-pack.ts`, `poly-place.ts`). Its result
  goes through an integer step, so a last bit can move a whole packing.
- `patchwork.c:layoutTree` and `tree_map.c:squarify`: `0.5 * x` is `exact`.
- Do not work on #212; if a row here explains it, comment on #332.

**Acceptance**
- Given native's value for one input per changed function, then `toBe` equal.
- Given the `pack-*` probes (neato, circo) and patchwork `shapes.gv`, then svg and
  xdot equal native.
- Given `check-ledger.mjs T10`, then exit 0.

**Observability:** N/A. **Rollback:** Reversible.
