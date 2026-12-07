# T5 — regenerate the failure-site inventory (`test(T5)`, typescript-pro)

## Context
`test/corpus/failure-sites.json` records `generatedFrom: { cRoot: "graphviz-16.1.2/lib", oracle: "16.1.2" }` and
C failure sites with `file:line`. 16.1.3 moved lines (refactors) and added or removed some sites (e.g. the sparse
`QuadTree` failure path, `81656376a`). The CLI merges, so hand-edited fields and hand-seeded rows survive. AD-6.

## Task
1. `failure-sites.test.ts`: the version expectation → `'16.1.3'` (from `ORACLE_VERSION` if importable without a
   magic literal). Red.
2. `npx tsx test/tools/failure-sites/cli.ts --c ~/git/graphviz-16.1.3/lib --src src --out
   test/corpus/failure-sites.json`. Check `generatedFrom` reads 16.1.3 and `graphviz-16.1.3/lib`.
3. Report counts by kind and class before → after, rows added/removed, and any hand-edited row whose C anchor no
   longer resolves.

## Write-set
`test/corpus/failure-sites.json`, `test/corpus/failure-sites.test.ts`.

## Acceptance criteria
- Given the regenerated file, then `generatedFrom.oracle` is `16.1.3` and `cRoot` names `graphviz-16.1.3/lib`.
- Given `failure-sites.test.ts` and `test/tools/failure-sites/scan.test.ts`, then both pass.
- Given hand-edited rows, then each survives or the hand-back lists it with the reason.

## Observability / rollback
N/A. Reversible.
