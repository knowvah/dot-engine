<!-- SPDX-License-Identifier: EPL-2.0 -->

# T3: docs and notes

**Agent:** inline. **Depends on:** T1, T2.
**Commit:** `docs(T3): record that the port follows graphviz!5212`

## Write-set

| File | Change |
|---|---|
| `docs/known-divergences.md` | the passages below |
| `docs/newrank-c-trace.md` | lines 225 and 259 cite `classify.ts:425-430` and `:427`; correct them if T1 moved those lines |
| `.agent-notes/issue-161.md`, `.agent-notes/issue-301.md` | mark the entries that say 2764 or 2765 reaches the guard as superseded by #378 |

## Steps

Line numbers are those of `e6b97d14`.

| Where in `known-divergences.md` | Change |
|---|---|
| U-series intro (1416-1421) | the port follows U2 since #376, U3 since #377 and U4 since #378; drop "It follows U4 in the issue its row names; until that lands ..." |
| Row U4 (1428) | status: "filed, carried onto 16.1.3; the port follows it since #378", in the words of rows U2 and U3 |
| 16.1.2 intro (1498-1508) | `2764` and `2764_1` no longer reach `conc_slope`'s fallback since graphviz!5212 ([U4](#u4)); the past-tense account of #301 stays |

The five rows stay `conformant` in `parity.json`: they were conformant before the oracle changed and
equal it again. There is no roster to edit. Search the doc for every other `2764`, `2765`, `b15` and
`#378`, and change only what is now false. The b15 text at 1720 is about an older state and is not
this mission's.

## Acceptance criteria

- Given row U4, when read, then it says that the port follows the fix and names #378.
- Given `npx vitest run test/corpus test/docs`, when run, then it exits 0.

## Observability

N/A.

## Rollback

Reversible: revert the commit.

## Quality bar

Gate 4 green. `parity*.json` and `PARITY*.md` are not edited.
