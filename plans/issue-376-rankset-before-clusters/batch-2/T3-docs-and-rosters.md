<!-- SPDX-License-Identifier: EPL-2.0 -->

# T3: docs and rosters

**Agent:** inline. **Depends on:** T1.
**Commit:** `docs(T3): record that the port follows graphviz!5195`

## Write-set

| File | Change |
|---|---|
| `docs/known-divergences.md` | the five places below |
| `test/corpus/known-divergences-examples.test.ts` | rosters ([AD-5](../decisions.md#ad-5-render-skip-rosters)) |
| `.agent-notes/2825-rebuild-vlists-abort.md`, `.agent-notes/1581-clustht-recovery-window.md` | one line at the top: superseded for these inputs by #376, the mechanism text stays |

## Steps

1. **U2 row** (line 1416): the port follows the fix since #376; the status no longer says
   "the port follows in". Keep the "Drop when" cell.
2. **Paragraph above the table** (line 1408, "U2 to U4 were carried ... ahead of the
   port"): U2 is done, U3 and U4 are still ahead.
3. **A4** (lines 600-670): 1581 and 2825 are no longer members. Say that graphviz!5195
   fixed their cause and that both render and agree since #376. Keep the history, marked
   as the state before.
4. **Render-skip section** (lines 1590-1650): the rows `install_in_rank` (1581, 2761,
   2761_1) and `rebuild_vlists` (2825) leave the table. The stated counts follow: 36 to
   32 ids, 29 to 27 surveyed, 7 to 5 admitted. Name the four ids in prose, as the #314 ids
   are. Correct the paragraph that says the port throws on 2761 and 2761_1 (#235): they
   render now, and #235 has no known input again.
5. **Other mentions** of the 13 ids: `grep -n` each and correct what is now false. Leave
   entries that record an older state as history. Line 1448 (#149) stays.
6. **Roster test:** take 1581 and 2825 out of `RENDER_SKIP_SURVEYED`, 2761 and 2761_1 out
   of `RENDER_SKIP_ADMITTED`. Add a roster for the four with the issue number, whose
   `parity.json` verdict may be `oracle-error` or `conformant`, reusing
   `harnessImageRowsOff` (rename it if its name no longer fits). Test that the doc names
   them in prose and not in a table, as for the #314 ids.

Do not touch `docs-site/` translations: a changed source page is marked stale by its hash
and translated separately. Do not edit `parity.json` or any `PARITY*.md`.

## Acceptance criteria

- Given the doc, when row U2 is read, then it says the port follows the fix and names #376.
- Given `npx vitest run test/corpus test/docs`, when run before the next full survey, then
  it is green; and given a survey that makes the four rows `conformant`, then the roster
  test stays green (covered by a test on made-up rows, as for #314).

## Observability

N/A: no new observable operations.

## Rollback

Reversible: revert the commit.

## Quality bar

Gate 4 green. Plain wording, lines as the file wraps them.
