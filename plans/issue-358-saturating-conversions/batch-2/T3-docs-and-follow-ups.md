<!-- SPDX-License-Identifier: EPL-2.0 -->

# T3: docs and follow-ups

**Agent:** inline. **Depends on:** T1, T2.
**Commit:** `docs(divergences): the port saturates as 16.1.3 does (#358)`

## Write-set

`docs/known-divergences.md` only. Do not touch `parity*.json`, `PARITY*.md` or the
`accepted-divergences*.json` registries (AD-6).

## Task

1. Lines 230-239 (the walk totals) and 247-252: the numbers are from the 16.1.3 walks and
   stay. Say that `2783` and `2784` rejoin when the `dot` survey is next run, as #358 is
   ported.
2. A10 status (lines 1320-1328): still no live entry. The port now equals 16.1.3 on
   `dot`, so the two ids rejoin the walks at the next survey, and the entries retired in
   `1ac8efd5` are needed again; `2783` never had any.
3. The 16.1.3 table, row #358 (line 1567): say that it is ported, as the row of #361
   does, and that the tables change at the next survey.
4. Follow-ups, by the queue rules. Search first; do not repeat what is already there.
   - `margin=nan|inf`: audit ticket #319 covers `emit.c`. Add one checklist line with
     `gh issue comment 319`: the function, the symptom, the probe path
     (`plans/issue-358-saturating-conversions/harness/known-other.txt`).
   - `%g` of the group scale: no audit ticket covers `gvrender_core_svg.c` (#309 is
     `gfmt5` in `output.c`). Search `gvrender_core_svg.c in:title,body`; without a match
     for `svg_begin_page`, `gh issue create --label follow-up`, first line
     `C: plugin/core/gvrender_core_svg.c:svg_begin_page`.

## Acceptance criteria

- Given the docs, when a reader looks up 2784, then they learn that the port follows
  16.1.3 and that the tables are older than the fix.
- Given `npx vitest run test/docs test/corpus`, then exit 0.
- Given the two defects, then each has a home on GitHub, named in the journal.

## Observability

N/A: no new observable operations.

## Rollback

Reversible: revert the commit.
