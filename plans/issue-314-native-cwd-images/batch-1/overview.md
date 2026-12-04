# Batch 1: harness changes

Three independent write-sets. Run them inline in order (T1, T2, T3). Each is
small and a parallel split is not justified (`rules/parallelism.md`). T2's
sizer is only observable together with T1's cwd, so the row-level check waits
for T4.

| ID | Description | Agent | Writes | Depends On | Done |
|---|---|---|---|---|---|
| T1 | Native runs from the corpus root; native caches salted; fitness test | inline | `test/corpus/oracle-env{,.test}.ts`, 13 walker/tool `.ts`, 2 `.mjs`, `test/corpus/native-cwd.test.ts`, `test/corpus/README.md` | — | [x] |
| T2 | Corpus image sizer; workers register it | inline | `test/corpus/corpus-image-sizer{,.test}.ts`, `test/corpus/render-one*.ts` (6), `test/corpus/README.md` (its own section) | — | [x] |
| T3 | Move the five #314 ids out of the render-skip roster and doc | inline | `test/corpus/known-divergences-examples.test.ts`, `docs/known-divergences.md` | — | [x] |

`test/corpus/README.md` is written by T1 and T2 in sequence (one section each),
never at the same time.

Interface between T1 and T2: both use the corpus root
`process.env.CORPUS_ROOT ?? ORACLE_CORPUS_ROOT`. The walkers already compute
it as `ROOT`/`CORPUS`. The workers inherit the walker's environment, so they
compute the same value.
