# T4: docs and issue comments

## Task

1. `docs/known-divergences.md` (AD-6):
   - Remove the #302 row from the 16.1.2 table (`:1428`).
   - Rewrite "On three of the admitted ids the port does not render either"
     (`:1489-1493`) so that it names `2761` and `2761_1` (#235) only. Add one
     sentence: since #302 the port reports `2746`'s `Proutespline failed` and
     `lost 00 1 edge` as native does, and renders.
   - Keep `2746` in the render-skip table's `Proutespline failed` row: native
     still skips rendering it.
   - Re-read the section's intro sentence ("These are not accepted deltas:
     each is open work on its issue"). It must still be true of the rows that
     remain.
2. Run `npx vitest run test/docs` and fix only what this edit broke.
3. Comment on #311: the `docs-site/*/divergences.md` locales that still list
   #302 (find them with `grep -ln "#302\|issues/302" docs-site`). Do not edit
   `docs-site`.
4. Comment on #318: its `neatosplines.c:makeSpline` checklist line is resolved
   by this mission (commit subject, test file). Quote AD-4's catch count. Do
   not edit the issue body.

## Write-set

`docs/known-divergences.md`; issue comments on #311 and #318; this plan's
`decision-journal.md`.

## Acceptance criteria

- Given `grep -n "302" docs/known-divergences.md`, when run, then no line
  calls #302 open work.
- Given `npx vitest run test/docs`, when run, then it exits 0.

**Observability:** N/A — no new observable operations.
**Rollback:** Reversible.
