# T3: `docs/known-divergences.md`

## Task

Per AD-4, after T2's survey:

1. Delete the [#300] row of the 16.1.2 table (`docs/known-divergences.md:1428`).
2. In the paragraph below the table (`:1433-1436`), replace "`2870_3` is the
   [#300] row above" with a sentence saying `2870_3` equals native 16.1.2 on
   svg, xdot, `-Tdot`, `plain`, `json` and the imagemap since #300. Use the
   formats T2's survey actually measured equal. If a format is not equal, say
   which one and stop (stop 3).
3. Run `npx vitest run test/docs`; commit `docs(T3): …`.

Leave ADR-0004, registries, dashboards and `PARITY-*.md` alone (AD-4).

## Write-set

`docs/known-divergences.md`.

## Read-set

`docs/known-divergences.md:1410-1445`; [T2-survey.md](T2-survey.md)'s table.

## Acceptance criteria

- Given the docs, when `grep -n '#300' docs/known-divergences.md` runs, then no
  table row names #300 as open work.
- Given `npx vitest run test/docs`, then it exits 0.

**Observability:** N/A — no new observable operations.
**Rollback:** Reversible (revert the commit).
