# T4: `docs/known-divergences.md`

## Task

Per AD-5, after T3's survey:

1. Delete the [#301] row of the 16.1.2 table (`docs/known-divergences.md:1428`).
   Re-read the paragraph above the table (`:1418-1422`) and the one below it,
   and fix any sentence that counted or named #301 as open.
2. Comment on #311 (stale `docs-site` locales): one line saying #301 is done
   on `chore/issue-queue`, so the #301 row in each `docs-site/*/divergences.md`
   (23 locales at planning) goes when the locales are next synced. Do not edit
   `docs-site/`.
3. Run `npx vitest run test/docs`; commit `docs(T4): …`.

Leave ADR-0004, registries, dashboards and `PARITY-*.md` alone (AD-5).

## Write-set

`docs/known-divergences.md`.

## Read-set

`docs/known-divergences.md:1410-1440`; [T3-survey.md](T3-survey.md)'s table.

## Acceptance criteria

- Given the docs, when `grep -n '#301' docs/known-divergences.md` runs, then no
  table row names #301 as open work.
- Given `npx vitest run test/docs`, then it exits 0.

**Observability:** N/A — no new observable operations.
**Rollback:** Reversible (revert the commit).
