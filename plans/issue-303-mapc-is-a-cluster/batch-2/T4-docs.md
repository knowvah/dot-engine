# T4: docs and issue comments

## Task

1. `docs/known-divergences.md` (AD-6):
   - `:242`: fdp `2717` is no longer a "pending 16.1.2 port". Say that it is
     now ported (#303), and that native's output for it varies between two
     layouts (so the walks may read it `oracle-nondeterministic`). Keep the
     sentence true for `1436` and `graphs-clustlabel`.
   - The 16.1.2 table (`:1424-1427`): remove the #303 row. Rewrite the intro
     (`:1419-1422`, "Only two upstream changes move a corpus result … These
     are not accepted deltas: each is open work on its issue") so that it
     stays true. The `mapc` change is ported; the render skip (#299) remains.
   - `:1723` (closed fdp json entry): "Native fdp exits 139 on `2717` in every
     format, so it has no reference" was true at 16.1.1. Say that 16.1.2
     renders it, and that the port matches native's majority layout since
     #303.
   - If the fdp counts table (`:204-208`) or its prose would need new numbers,
     leave them: the maintainer's pre-merge survey sets them.
2. Run `npx vitest run test/docs` and fix only what this edit broke.
3. Comment on #311: the `docs-site/*/divergences.md` locales that still list
   #303 (`grep -rln "issues/303" docs-site`). Do not edit `docs-site`.
4. Comment on #332 (audit): #303 is resolved by this mission (commit subject,
   the `mapc` test describe). #224 is unaffected (AD-4, base == head on `2841`).
   Native `2717` gives two layouts. Do not edit the issue body.

## Write-set

`docs/known-divergences.md`; issue comments on #311 and #332; this plan's
`decision-journal.md`.

## Acceptance criteria

- Given `grep -n "303\|2717" docs/known-divergences.md`, when run, then no line
  calls #303 or `2717`'s `mapc` divergence open work.
- Given `npx vitest run test/docs`, when run, then it exits 0.

**Observability:** N/A. **Rollback:** reversible.
