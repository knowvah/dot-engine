# Batch 1: the two silent hard failures, and the #278 fixture

T1 and T2 share no file and can run in parallel. T2's ddmin loop runs native
many times: check `uptime` first (above 12, wait or run T1 first).

| ID | Description | Agent | Writes | Depends On | Done |
|---|---|---|---|---|---|
| T1 | `checkpath`'s two `LL coord > UR coord` errors (#227) and the two `illegal values of prev/next` errors (#229) | typescript-pro | `src/common/splines-routespl.ts`, `src/common/splines-constants.ts`, `src/common/splines-routespl.test.ts` (or a new `splines-routespl-diagnostics.test.ts`), `src/layout/dot/flat-2723.test.ts` | — | [x] |
| T2 | re-reduce the 2796 lost labelled flat edge fixture on 16.1.2 (#278) | general-purpose | `src/layout/dot/__fixtures__/2796-flat-labeled-lost.dot`, `src/layout/dot/routing-failure-once.test.ts`, `plans/issue-323-routespl-audit/harness/ddmin.mjs`, `plans/issue-323-routespl-audit/harness/native/c278-*` | — | [x] |

Specs: [T1](T1-checkpath-polygon-diagnostics.md), [T2](T2-fixture-2796.md).
