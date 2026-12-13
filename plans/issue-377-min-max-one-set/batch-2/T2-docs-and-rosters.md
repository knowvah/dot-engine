<!-- SPDX-License-Identifier: EPL-2.0 -->

# T2: docs and rosters

**Agent:** inline. **Depends on:** T1.
**Commit:** `docs(T2): record that the port follows graphviz!5211`

## Context

Two places call 1328 and 2745 layout errors: the U-series of `docs/known-divergences.md`, and
the render-skip section with the test that mirrors its id tables. Native renders both now, and
so does the port. #376 made the same edits for its ids; follow its wording.

## Write-set

| File | Change |
|---|---|
| `test/corpus/known-divergences-examples.test.ts` | rosters (lines 97-133) |
| `docs/known-divergences.md` | the passages below |

## Steps

1. **Rosters, first:** `1328` leaves `RENDER_SKIP_SURVEYED` (27 to 26), `2745` leaves
   `RENDER_SKIP_ADMITTED` (5 to 4). Add `['1328', '2745']` with issue `#377` to
   `RENDERS_AGAIN`, with a comment like the two above it. The doc tests fail until step 2.
2. **Doc:**

| Where | Change |
|---|---|
| U-series intro (lines 1416-1420) | the port follows U2 since #376 and U3 since #377; only U4 is still ahead |
| Row U3 (line 1426) | drop "Until the port follows, ... without an error"; status: "the port follows it since #377" |
| 16.1.2 intro (lines 1490-1500) | "Its 32 `dot` survey ids" becomes 30; `2745` is no longer a render skip |
| Render-skip heading (lines 1598-1605) | 32 ids to 30, 27 to 26, "The other 5" to 4, without `2745`; "records all 5" follows |
| Its table, `trouble in init_rank` | drop `1328` and `2745` |
| After the table | one paragraph: the two ids, what layout reported, native renders both since graphviz!5211 ([U3](#u3)), the port equals it since #377, their survey rows stay oracle errors until the next full survey |
| "Every other walk" (lines 1642-1656) | 1328 renders again too: "the 26 above, and `1328`, `1581` and `2825`"; it rejoins the walks at the next full survey |

   Line numbers are those of `083616b2`. The counts must still add up after the edit: check each
   number against the rosters and the sentence around it.
3. Search the doc for every other `1328`, `2745` and `#377`.

## Acceptance criteria

- Given the rosters, when `npx vitest run test/corpus test/docs` runs, then it exits 0.
- Given row U3, when read, then it says that the port follows the fix and names #377.
- Given `parity.json` as it is (both rows `oracle-error`), when the roster test runs, then it
  passes, and it also passes for `conformant`.

## Observability

N/A.

## Rollback

Reversible: revert the commit.

## Quality bar

Gate 4 green. `parity*.json` and `PARITY*.md` are not edited (AD-5).
