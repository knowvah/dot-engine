<!-- SPDX-License-Identifier: EPL-2.0 -->

# Decisions for issue #336

The ruling on the issue (model every contracted site) is the maintainer's. What
follows is how to carry it out.

## Auto-confirmed (unattended)

### AD-1: the site list comes from the oracle's IR, before optimisation

- **Question:** how to know that every contracted site was found.
- **Decision:** `harness/fma-sites.py` recompiles the carried sources with the
  build's own flags and reads `llvm.fmuladd`, `llvm.minnum` and `llvm.maxnum` with
  their source lines. clang picks contractions per expression in its front end.
- **Rejected:** counting `fmadd` in the dylibs. The build is ThinLTO without line
  tables and inlines static functions, so an instruction cannot be tied to a line.
- **Rejected:** `-O3` IR. It drops locations: `makeSimpleFlat`'s eight sites vanish
  from that list although `_dot_splines_` holds their `fmadd`s.

### AD-2: a loop reduction is checked in the disassembly

- **Question:** is an IR site always fused in the binary?
- **Decision:** yes, except a vectorised ordered reduction
  (`sum += a[i] * b[i]`): LLVM may emit `fmul` plus in-order `fadd` for the main
  loop and `fmadd` only for the tail. `lu.ts`, `smart-ini-x.ts` and
  `spring-driver.ts` model that. Each reduction row is read in the linked dylib and
  gets `vector` or `fused`; every other row needs no disassembly.
- **Rejected:** trusting the IR everywhere (wrong for reductions); disassembling
  all 765 rows (slow, and the IR already decides them).

### AD-3: `fma` is made exact

- **Question:** patch the signed zero only, or make `fma` correct?
- **Decision:** replace it with the round-to-odd algorithm of Boldo and Melquiond
  (2008) plus a BigInt path for extreme magnitudes: `harness/fma-model.ts`. It
  equals hardware on 1.6 million sampled inputs. The ruling asks for arm64's
  semantics, and the current code fails on 6% of half-ulp ties, on 22% of tiny
  inputs, and gives NaN for `fma(1e308, 1, -0)`.
- **Rejected:** the `-0` patch alone. It leaves the known wrong results in a
  function this mission calls from several hundred more places.
- **Consequence:** existing callers can change by one ulp on a tie. Gate 5 and the
  probes cover that.

### AD-4: a product that is always exact stays plain

- **Question:** write `fma(2, x, y)` where C has `2 * x + y`?
- **Decision:** no. When one factor is a constant power of two, the product is
  exact and both forms give the same double. Disposition `exact`, the constant in
  the note. "The inputs are usually round" is not a reason: only a constant or an
  integer type proves exactness.
- **Rejected:** fusing every row. It slows hot loops and hides which sites matter.

### AD-5: a site that moves output away from native

- **Question:** what if a confirmed fusion makes a line stop equalling native?
- **Decision:** first look for the port's own mistake (wrong operand fused,
  another difference upstream that used to cancel) and fix it if it is in the
  write-set. If the remaining cause is a platform libm difference, leave that site
  unfused, note it in the ledger row, and open one `needs-ruling` issue that names
  the row, the corpus id and the numbers. The rest of the mission goes on.
- **Rejected:** halting the mission for one row; landing the loss.

### AD-6: the `wedged` fill defects are fixed in T6

- **Finding:** native draws 16 Bezier pieces for a wedge of `probes/wedged.gv`
  where the port draws 8, and the port's `xdot` wedges are mirrored in y.
- **Mechanism of the count:** C's loop in `ellipse.c:genEllipticPath` runs
  `n = n << 1` once more after `found` is set. `src/render/svg-multicolor.ts`
  `numSubdivisions` breaks before that, so its `n` is half of C's. The second port
  of the same function, `src/common/ellipse-wedge.ts`, keeps C's order.
- **Ruled out:** the libm explanation in `wedged-divergence.test.ts`. Under V8,
  `ellipse-wedge.ts:ellipticWedge` gives native's 55 points for all four wedges of
  the probe, and `svg-multicolor.ts:ellipticWedge` gives 31.
- **The mirror** is not diagnosed yet; T6 states its mechanism before fixing it.
- **Decision:** fix both in T6. `genEllipticPath`, `estimateError` and
  `wedgedEllipse` are ledger rows, and the queue rules make a defect in a function
  being ported part of the mission. The guard test becomes a test against native.
- **For the maintainer:** this retires a divergence a test called accepted. It is
  not in `docs/known-divergences.md`, its stated cause is wrong, and the new output
  equals native.
- **Rejected:** fusing the sites and keeping the halved count.

### AD-7: fmin/fmax rows use the one helper

- **Decision:** where C calls `fmin`/`fmax` (or the `f` forms), the port calls
  `src/common/libm-fminmax.ts`. It differs from `Math.min`/`Math.max` only for a
  NaN operand. Where C uses a `MIN`/`MAX` macro or a comparison, the port's
  comparison stays; those are not in the ledger.
- **Rejected:** leaving `Math.max` in place. The ruling names these semantics, and
  NaN coordinates do reach layout code (`.agent-notes/nan-edge-endpoint-diagnosis.md`).

## Operational readiness

- **Observability:** none; a library with no runtime telemetry.
- **Rollback:** Reversible. Revert the one commit; no stored data or API changes.
- **Scale:** `fma` in JavaScript costs more than a multiply and an add. T2 and T11
  time a dot, a neato and an sfdp render; more than 10% slower is reported.
- **Compatibility:** no API change. Last-bit coordinate changes, toward native.

## Documentation against code

- `docs/known-divergences.md` section A8 says the `poly_init` contraction will not
  be emulated and that a fix was refuted. The ruling reverses that (T11).
- `src/render/wedged-divergence.test.ts` states a cause the code disproves (AD-6).

## Baseline

On `74a68199`: `npm run typecheck` exit 0; `npm test` exit 0;
`bash test/golden/gates.sh` 5 passed, 0 failed. Probes: every probe equals native in
svg and xdot except `wedged.gv`
([harness/baseline-probes.txt](harness/baseline-probes.txt)).
