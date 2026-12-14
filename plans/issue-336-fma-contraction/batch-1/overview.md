<!-- SPDX-License-Identifier: EPL-2.0 -->

# Batch 1: the helpers and the baseline

T1 changes the arithmetic every later task builds on. T2 records what "no line lost"
is measured against. Inline, in either order; T2's bundle comes from the base sha.

| ID | Description | Agent | Writes | Depends On | Done |
|---|---|---|---|---|---|
| [T1](T1-exact-fma-and-helpers.md) | Exact `fma`, one fmin/fmax helper (#329) | inline | `src/common/fma.ts`, `libm-fminmax.ts`, five callers, tests | — | [x] |
| [T2](T2-baseline.md) | Base bundle, corpus comparison, timings | inline | `harness/baseline-corpus.txt` | — | [x] |
