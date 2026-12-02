# Batch 1: port the NaN path, then close A6b

Three tasks, one commit each, in order. Run them inline: they are small, and T3
depends on T1 and T2's head output.

| ID | Description | Agent | Writes | Depends On | Done |
|---|---|---|---|---|---|
| T1 | [Remove the sgd guard; compute_bb NaN semantics](T1-sgd-guard-compute-bb.md) (AD-1, AD-2), red tests first | direct | `src/layout/neato/sgd.ts`, `src/layout/neato/sgd.test.ts`, `src/layout/neato/splines.ts`, `src/layout/neato/splines.branch.test.ts`, `src/layout/pack/index.ts`, `src/layout/pack/index.branch.test.ts`, one new layout-level test file `src/layout/neato/sgd-coincident.test.ts` | — | [x] |
| T2 | [printG5 prints C's %.5g for nan, inf, -0](T2-printg5-nonfinite.md) (AD-3) | direct | `src/render/map.ts`, `src/render/map.branch.test.ts`, `src/util/printf-round.ts` (export only), `src/layout/neato/sgd-coincident.test.ts` (adds the plain assertions) | T1 | [x] |
| T3 | [Close A6b](T3-close-a6b.md) (AD-4) | direct (an agent may translate the 23 locale sections) | `test/corpus/accepted-divergences-engines.json`, `docs/known-divergences.md`, `docs-site/divergences.md`, `docs-site/<locale>/divergences.md` ×23, the i18n hash store that `test/docs/i18n-status.test.ts` reads | T1, T2 | [x] |

Interfaces:

- T1 → T2: no new export. `computeBBFromPos(g)` and `computeSubgraphBB(g, m,
  r?)` keep their signatures. For a non-empty graph whose node coordinates are
  all NaN, they return `{ ll: {x: INT_MAX, y: INT_MAX}, ur: {x: -INT_MAX, y:
  -INT_MAX} }`.
- T2 → T3: `printG5(v: number): string` returns `nan`, `inf`, `-inf`, `-0`
  for those inputs. `harness/compare.mjs` on a head bundle prints 18 SAME,
  which is T3's precondition.
