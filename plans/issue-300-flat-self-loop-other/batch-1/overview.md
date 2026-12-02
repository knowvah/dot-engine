# Batch 1: the port

One task. It writes `src/`; nothing else runs while it does.

| ID | Description | Agent | Writes | Depends On | Done |
|----|-------------|-------|--------|------------|------|
| T1 | `ND_other` self-loop filter, unit + regression tests, stale comments | inline | `src/layout/dot/flat.ts`, `flat.branch.test.ts`, `flat-self-loop-2870.test.ts` (new), `flat-other-label.test.ts` | — | [x] |

Exit: gates 1-2 green; `2870_3` renders on six formats with `-Tplain` equal to
native. Spec: [T1-port-filter.md](T1-port-filter.md).
