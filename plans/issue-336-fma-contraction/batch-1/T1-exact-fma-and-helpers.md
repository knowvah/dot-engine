<!-- SPDX-License-Identifier: EPL-2.0 -->

# T1: an exact `fma` and one fmin/fmax helper (#329)

**Context.** `src/common/fma.ts:fma` is a Dekker/Knuth approximation. Against arm64
hardware it is wrong on half-ulp ties, near underflow, on `-0 + -0`, and returns
NaN for finite operands near 1e308 (the splitter overflows). Two older fmin/fmax
helper pairs order signed zeros by operand position.

**Write-set.** `src/common/fma.ts`, `fma.test.ts`, `libm-fminmax.ts` (its test file:
create `libm-fminmax.test.ts`), `src/common/emit-bb.ts`, `src/layout/neato/`
`quad-prog-solve.ts`, `stress-models.ts`, `lu.ts`, `quad-prog-vpsc-overlap.ts`,
`src/render/svg-graph.ts`, tests that import the removed helpers.

**Read-set.** `../harness/fma-model.ts`, `../harness/fma-check.ts`,
`../harness/fma-ref.c`, [AD-3](../decisions.md#ad-3-fma-is-made-exact),
[AD-7](../decisions.md#ad-7-fminfmax-rows-use-the-one-helper).

**Steps**
1. Tests first, in `fma.test.ts`: one pinned hardware value per class that fails
   today (tie, underflow, `fma(0, -5, -0)` is `-0`, `fma(1e308, 1, -0)`,
   `fma(0, 1e308, -1)`), plus infinities and NaN.
2. Port the model into `fma.ts`. Keep the signatures of `fma` and `fms`. Split
   `fmaExact` to fit the 30-line limit; `triang.ts:dyadic` shows the local style.
   Cite the paper and update the header, which now claims an approximation.
3. `cc -O2 -o $TMPDIR/fma-ref ../harness/fma-ref.c`, then
   `npx tsx <harness>/fma-check.ts $TMPDIR/fma-ref` prints 0/0/0 on all eight lines.
4. Remove `fmax`/`fmin` from `emit-bb.ts` and `fmaxf`/`fminf` from
   `quad-prog-solve.ts`; callers import `libm-fminmax.ts`. Test both zero orders
   and both NaN positions there.
5. Check that `fmaf` equals C `fmaf` the same way on random floats; it claims to be
   exact. If it is not, fix it here.

**Interface outputs** (all later tasks): `fma(a, b, c): number` = round(a*b + c);
`fms(a, b, c): number` = round(c - a*b); `fmax(a, b)`, `fmin(a, b): number`.

**Acceptance**
- Given 1.6 million sampled triples, when `fma-check.ts` runs, then 0 mismatches.
- Given `fma(0, -5, -0)`, then `Object.is(result, -0)`.
- Given `grep -rnE 'function f(max|min)f?\b' src`, then only `libm-fminmax.ts`.
- Given the existing suites, when run, then green with no re-pin, or each re-pin
  equals native.

**Observability:** N/A, no new observable operations. **Rollback:** Reversible.
