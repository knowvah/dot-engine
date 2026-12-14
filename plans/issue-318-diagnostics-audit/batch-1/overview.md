# Batch 1: registry scanner and newline fitness

One task. Batch 2 needs its registry ids (T7 classifies them) and its newline
check (every new call site in batch 2 must pass it).

| ID | Description | Agent | Writes | Depends On | Done |
|---|---|---|---|---|---|
| T1 | `agwarningf` / `agerr-prev` kinds in the scanner, regenerated registry, trailing-`\n` fitness test and fixes (#246) | inline | `test/tools/failure-sites/scan.ts`, `scan.test.ts`, `test/corpus/failure-sites.json`, new `test/corpus/agerr-literals.test.ts`, `src/ortho/index.ts`, `src/layout/neato/poly.ts`, any `src/` file the new test flags | — | [x] |

Commit: `test(T1): list warning sites in the failure-site registry`.
