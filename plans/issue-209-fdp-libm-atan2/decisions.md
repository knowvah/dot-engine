<!-- SPDX-License-Identifier: EPL-2.0 -->

# Decisions: issue #209

| AD | Decision |
|---|---|
| [AD-1](#ad-1-a-bigint-ziv-atan2-written-here-from-published-algorithms) | Own correctly rounded `atan2`: BigInt fixed point, Ziv rounding test |
| [AD-2](#ad-2-two-call-sites-fdps-port-sites-only) | Swap only fdp's two port sites |
| [AD-3](#ad-3-correctly-rounded-on-every-input-no-hybrid) | Correct rounding on every finite non-zero input, no hybrid |
| [AD-4](#ad-4-verification-in-three-layers) | Verify in three layers: fixture, offline sample, port-site arguments |
| [AD-5](#ad-5-update-the-ledger-bullet-in-place) | Update the fdp libm ledger bullet in place, all 23 locales |
| [AD-6](#ad-6-no-corpus-or-golden-record-changes) | No corpus or golden record edits |

The maintainer's ruling on #209 (comment "Revised ruling (maintainer): Option 2")
is the scope: a correctly rounded `atan2` at fdp's port sites; `sin`/`cos` stay
unmodelled; derive only from published algorithms or EPL-2.0-compatible source;
never disassemble or trace Apple's libm; black-box output comparison is allowed.

## Auto-confirmed (unattended)

Planned by `/plan-mission --unattended next` on 2026-12-09. Each decision below
was taken without a person present; the rejected options and the evidence are
recorded so the maintainer can audit them.

### AD-1: a BigInt Ziv atan2 written here from published algorithms

- **Decision:** `src/common/libm-atan2.ts` computes `atan2(y, x)` for finite
  non-zero operands in BigInt fixed point and rounds once to the nearest double:
  1. Reduce to `t = min(|y|,|x|) / max(|y|,|x|)` in [0, 1], exact as a ratio of
     the operands' integer significands and exponents.
  2. Evaluate `atan(t)` at `W` fraction bits: argument halving
     `atan t = 2·atan(t / (1 + √(1 + t²)))` (BigInt integer square root) until
     `t < 2^-8`, then the alternating Taylor series to `W` bits.
  3. Reconstruct: `π/2 − a` when `|y| > |x|`, `π − a` when `x < 0`, the sign of
     `y`. π comes from Machin's formula `16·atan(1/5) − 4·atan(1/239)` at `W`
     bits, cached by `W`.
  4. Ziv's test: with a proven error bound of `E` units of `2^-W`, round
     `R − E` and `R + E` to double (on the subnormal grid when the result is
     below `2^-1022`, so it rounds once). Equal: return it. Otherwise raise `W`
     (for example by 64 bits) and repeat. `atan` of a non-zero rational is
     irrational, so the true value is never a rounding midpoint and the loop ends.
  5. Tiny `t` (a result far below 1): choose `W` from `t`'s exponent so the
     result keeps at least 53 + guard significant bits (a fixed `W` loses them).
- **Why:** the ruling's provenance rule. Every step is a textbook algorithm
  (Ziv, "Fast evaluation of elementary mathematical functions with correctly
  rounded last bit", ACM TOMS 17(3), 1991; Machin's formula; the half-angle
  identity; the Taylor series), and the code is written here, so no third-party
  license is involved. BigInt is ES2020 and browser-safe; `src/xdot/strtod.ts`
  and `src/common/arith.ts` already use it. The sites call `atan2` a few hundred
  times per layout at most (#142: 6 to 180 calls per input), so speed is not a
  constraint; the module must stay within the complexity hook (functions ≤ 30
  NLOC, CCN ≤ 10, file ≤ 500 lines).
- **Rejected:**
  - Port CORE-MATH's binary64 `atan2`. The retrieved evidence shows an MIT-style
    notice only on CORE-MATH's binary32 `atan2f` (as carried in glibc); the
    binary64 file's license was not confirmed. Its size (tables, 64-bit integer
    arithmetic) also fights the complexity hook and adds transcription risk.
  - Port LLVM libc's `atan2` (Apache-2.0 WITH LLVM-exception). Whether its double
    `atan2` is correctly rounded was not verified, and Apache-2.0 inside an
    EPL-2.0 source tree is a license call for the maintainer.
  - Double-double refinement of a `Math.atan2` seed. It needs `sin`/`cos` to 106
    bits, which is the same problem again, and without a fallback it cannot
    prove correct rounding.
  - A table of traced values, like `src/common/libm-trig.ts`. The arguments here
    depend on the layout, so a table covers only the inputs it was traced from.
- **Evidence:** web search for CORE-MATH's license (binary32 notice found,
  binary64 not); `src/common/libm-hypot.ts` (the black-box precedent the ruling
  names); BigInt users found with `grep -rln BigInt src`.

### AD-2: two call sites, fdp's port sites only

- **Decision:** replace `Math.atan2` with `libmAtan2` at
  `src/layout/fdp/ports.ts:81` (`lib/fdpgen/layout.c:getEdgeList`) and
  `src/layout/fdp/tlayout-init.ts:128` (`lib/fdpgen/tlayout.c:initPositions`,
  the enclosing ellipse of the `n_pos > 1` branch). Nothing else.
- **Rejected:** also `src/layout/fdp/normalize.ts:85` (fdp's rotation, not a port
  site; #213 covers its contraction), `src/common/splines-path-shared.ts:concSlope`
  (dot `concentrate`, named in the issue's last comment, which postdates the
  ruling and reports no output difference), and the other 20 `Math.atan2` calls.
  The ruling says "only, at fdp's port sites".
- **Follow-through:** T2 files one `needs-ruling` issue asking whether to extend
  `libmAtan2` to `conc_slope` (the queue rules' route for a question about part of
  the work), unless an open issue already asks it.
- **Note:** the `tlayout.c` site runs for any graph with two or more pinned
  nodes, with or without clusters, so gate 6 covers pinned inputs as well.

### AD-3: correctly rounded on every input, no hybrid

- **Decision:** the model returns the correctly rounded double on every finite
  non-zero input; NaN, zero and infinite operands return `Math.atan2(y, x)`
  (C99 Annex F values, each exact or the correctly rounded constant; T1's test
  checks every one against the native black box).
- **Evidence gathered at planning** (black box, `harness/atan2-native.c` against
  `harness/atan2-cr.py`): macOS arm64 `atan2` is **not** correctly rounded on
  every input. It differs from the correctly rounded double by one ulp on 101 of
  30,000 random inputs (seed 209 generator, 0.34%) and 18 of 4,000 (seed 7,
  0.45%), spread over all four octant classes, so no simple reduction explains
  it. V8's `Math.atan2` differs from macOS on 3,036 of the same 30,000 (10.1%).
  #142's 175 of 175 traced calls were all correctly rounded.
- **Consequence:** the model is about 30 times closer to the oracle than V8,
  not exact. A traced port-site call where Apple is not correctly rounded is
  possible; per the ruling, a row still off after the model stays accepted
  drift, and T2 records which rows and why.
- **Rejected:** fitting Apple's non-correctly-rounded cases. That needs Apple's
  algorithm, which the ruling forbids deriving from the binary, and the misses
  show no pattern a published algorithm would explain.

### AD-4: verification in three layers

1. **Unit fixture** (`test/helpers/atan2-vectors.ts`, used by
   `src/common/libm-atan2.test.ts`, the `hypot-vectors.ts` pattern): hex triples
   `[y, x, atan2]` from `harness/atan2-cr.py`, at least 200 rows covering each
   octant, `|y| = |x|`, ratios near 2^-8 (the halving cut-off), tiny ratios
   with normal and subnormal results, huge and tiny operands, results next to
   ±π and ±π/2, the issue's conc_slope pairs, and every input where the
   planning sample found Apple ≠ V8 (both kinds of result).
2. **Offline sample** (journal only, not a unit test): 100,000 random inputs
   (`atan2-cr.py gen 100000 209`): the model must equal `atan2-cr.py cr` on every
   one, and differ from `atan2-native` exactly where the correctly rounded value
   does.
3. **Port-site arguments:** temporary logging (reverted before commit) of
   `(y, x)` at both sites over gate 6's tier A rows on the head. Feed them to
   `atan2-native`; record every call where the model and Apple differ. Expected
   zero; any non-zero call names a row that stays drift under AD-3.

### AD-5: update the ledger bullet in place

- **Decision:** rewrite the bullet "fdp can differ from native through host libm
  `cos`/`sin`" (`docs/known-divergences.md:1689-1697`) to say that `atan2` at the
  two port sites is modelled (correctly rounded, `src/common/libm-atan2.ts`),
  that `cos`/`sin` at the port placement remain unmodelled (ruling on #209), and
  which measured rows still differ. Carry the same change into the matching
  bullet of all 23 `docs-site/<locale>/divergences.md` pages and refresh their
  `sourceHash` (`npm run docs:i18n-hashes`); `npm run docs:i18n-status` must print
  `stale pages: 0`.
- **Rejected:** a new bullet (the ledger states current status per divergence);
  refreshing hashes without translating (`.agent-notes/issue-143.md`).
- **Evidence:** #189's AD-3 did the same for the sgd bullet.

### AD-6: no corpus or golden record changes

- **Decision:** no edit to `test/corpus/*.json`, `test/golden`, attribution
  files or accepted-divergence ledgers. The maintainer's full survey over the
  queue branch re-walks fdp and retires what now passes.
- **Rejected:** retiring `drift-exonerated` rows here: the queue rules reserve
  the full survey for the maintainer.

## Baseline

At planning, on `e08b9daf` (load average 44-60 from another session):
`npm run typecheck` exit 0; `npm test` exit 0; `bash test/golden/gates.sh`
5 passed, 0 failed; `npx vitest run test/corpus test/docs` exit 0. There is no
lint script in `package.json`; the typecheck is the static gate.
