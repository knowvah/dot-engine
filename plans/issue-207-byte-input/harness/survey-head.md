# Gate 6: reach-row survey at the head

Written by `survey-table.mjs` from `survey.mjs` runs (base tree `d177f246`, string input through the old harness decode; head, byte input written with `encodeBytes`; native, the carried 16.1.2 oracle). Lines are compared as bytes. `q` marks a quarantined id (malformed fuzz input): native exits 1 on those, with or without output.

"Diff lines" is native lines unmatched plus port lines unmatched in a longest-common-subsequence alignment. "Lost" is native lines that matched on base and do not match on head: by the two alignments, and by content (copies of each line text). An svg row keeps 6 diff lines by design (the generator comment and the `<svg>` tag wrap). A json row keeps a large count by design: the port prints the same values in `JSON.stringify`'s layout, and the json track compares values. "Port run" is how the base and head workers ended (`ok`, `exit N`, `timeout`, `spawn failed`); a row where either was killed or never started has no result and is counted under "no result", whatever its output compared as. `exit 1` is a finished run: the worker exits 1 when `parse` throws a syntax error.

## Summary

| run | rows | no result | head equals native | toward native | unchanged count | away | lost, aligned | lost, by content |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| 14 reach ids, engine dot, six formats | 84 | 0 | 54 | 10 | 20 | 0 | 4 | 0 |
| 9 applicable reach ids, seven other engines, xdot and plain | 126 | 0 | 116 | 6 | 4 | 0 | 0 | 0 |

## Engine dot, six formats (84 rows)

| id | q | engine | format | native | port run (base / head) | diff lines, base | diff lines, head | lost (aligned / by content) | result | stderr, head against native |
|---|---|---|---|---|---|---:|---:|---:|---|---|
| `tree-graphs-directed-Latin1` |  | dot | svg | ok | ok / ok | 6 | 6 | 0 / 0 | unchanged | equal |
| `tree-graphs-directed-Latin1` |  | dot | dot | ok | ok / ok | 2 | 0 | 0 / 0 | **equal** | equal |
| `tree-graphs-directed-Latin1` |  | dot | xdot | ok | ok / ok | 2 | 0 | 0 / 0 | **equal** | equal |
| `tree-graphs-directed-Latin1` |  | dot | plain | ok | ok / ok | 0 | 0 | 0 / 0 | equal (was equal) | equal |
| `tree-graphs-directed-Latin1` |  | dot | json | ok | ok / ok | 50 | 50 | 0 / 0 | unchanged | equal |
| `tree-graphs-directed-Latin1` |  | dot | cmapx | ok | ok / ok | 0 | 0 | 0 / 0 | equal (was equal) | equal |
| `1308_1` | q | dot | svg | exit 1 | ok / ok | 10 | 6 | 0 / 0 | toward | native-only 1, head-only 0 |
| `1308_1` | q | dot | dot | exit 1 | ok / ok | 2 | 0 | 0 / 0 | **equal** | native-only 1, head-only 0 |
| `1308_1` | q | dot | xdot | exit 1 | ok / ok | 2 | 0 | 0 / 0 | **equal** | native-only 1, head-only 0 |
| `1308_1` | q | dot | plain | exit 1 | ok / ok | 2 | 0 | 0 / 0 | **equal** | native-only 1, head-only 0 |
| `1308_1` | q | dot | json | exit 1 | ok / ok | 802 | 800 | 0 / 0 | toward | native-only 1, head-only 0 |
| `1308_1` | q | dot | cmapx | exit 1 | ok / ok | 0 | 0 | 0 / 0 | equal (was equal) | native-only 1, head-only 0 |
| `1367` |  | dot | svg | ok | ok / ok | 10 | 6 | 0 / 0 | toward | equal |
| `1367` |  | dot | dot | ok | ok / ok | 2 | 0 | 0 / 0 | **equal** | equal |
| `1367` |  | dot | xdot | ok | ok / ok | 2 | 0 | 0 / 0 | **equal** | equal |
| `1367` |  | dot | plain | ok | ok / ok | 2 | 0 | 0 / 0 | **equal** | equal |
| `1367` |  | dot | json | ok | ok / ok | 3776 | 3774 | 0 / 0 | toward | equal |
| `1367` |  | dot | cmapx | ok | ok / ok | 0 | 0 | 0 / 0 | equal (was equal) | equal |
| `1472` |  | dot | svg | ok | ok / ok | 876 | 6 | 0 / 0 | toward | equal |
| `1472` |  | dot | dot | ok | ok / ok | 576 | 0 | 0 / 0 | **equal** | equal |
| `1472` |  | dot | xdot | ok | ok / ok | 1508 | 0 | 0 / 0 | **equal** | equal |
| `1472` |  | dot | plain | ok | ok / ok | 426 | 0 | 0 / 0 | **equal** | equal |
| `1472` |  | dot | json | ok | ok / ok | 13156 | 12684 | 0 / 0 | toward | equal |
| `1472` |  | dot | cmapx | ok | ok / ok | 0 | 0 | 0 / 0 | equal (was equal) | equal |
| `1474` | q | dot | svg | exit 1 | ok / ok | 3770 | 6 | 0 / 0 | toward | native-only 5, head-only 0 |
| `1474` | q | dot | dot | exit 1 | ok / ok | 323 | 0 | 0 / 0 | **equal** | native-only 5, head-only 0 |
| `1474` | q | dot | xdot | exit 1 | ok / ok | 3471 | 0 | 0 / 0 | **equal** | native-only 5, head-only 0 |
| `1474` | q | dot | plain | exit 1 | ok / ok | 165 | 0 | 0 / 0 | **equal** | native-only 5, head-only 0 |
| `1474` | q | dot | json | exit 1 | ok / ok | 34070 | 33764 | 0 / 0 | toward | native-only 5, head-only 0 |
| `1474` | q | dot | cmapx | exit 1 | ok / ok | 0 | 0 | 0 / 0 | equal (was equal) | native-only 5, head-only 0 |
| `1489` | q | dot | svg | exit 1 | ok / ok | 270 | 6 | 0 / 0 | toward | native-only 1, head-only 0 |
| `1489` | q | dot | dot | exit 1 | ok / ok | 134 | 0 | 0 / 0 | **equal** | native-only 1, head-only 0 |
| `1489` | q | dot | xdot | exit 1 | ok / ok | 302 | 0 | 0 / 0 | **equal** | native-only 1, head-only 0 |
| `1489` | q | dot | plain | exit 1 | ok / ok | 94 | 0 | 0 / 0 | **equal** | native-only 1, head-only 0 |
| `1489` | q | dot | json | exit 1 | ok / ok | 1585 | 1433 | 4 / 0 | toward | native-only 1, head-only 0 |
| `1489` | q | dot | cmapx | exit 1 | ok / ok | 0 | 0 | 0 / 0 | equal (was equal) | native-only 1, head-only 0 |
| `1494` | q | dot | svg | exit 1 | exit 1 / exit 1 | 0 | 0 | 0 / 0 | equal (was equal) | native-only 103, head-only 3 |
| `1494` | q | dot | dot | exit 1 | exit 1 / exit 1 | 0 | 0 | 0 / 0 | equal (was equal) | native-only 103, head-only 3 |
| `1494` | q | dot | xdot | exit 1 | exit 1 / exit 1 | 0 | 0 | 0 / 0 | equal (was equal) | native-only 103, head-only 3 |
| `1494` | q | dot | plain | exit 1 | exit 1 / exit 1 | 0 | 0 | 0 / 0 | equal (was equal) | native-only 103, head-only 3 |
| `1494` | q | dot | json | exit 1 | exit 1 / exit 1 | 0 | 0 | 0 / 0 | equal (was equal) | native-only 103, head-only 3 |
| `1494` | q | dot | cmapx | exit 1 | exit 1 / exit 1 | 0 | 0 | 0 / 0 | equal (was equal) | native-only 103, head-only 3 |
| `1676` | q | dot | svg | exit 1 | exit 1 / exit 1 | 205 | 205 | 0 / 0 | unchanged | native-only 10, head-only 3 |
| `1676` | q | dot | dot | exit 1 | exit 1 / exit 1 | 76 | 76 | 0 / 0 | unchanged | native-only 10, head-only 3 |
| `1676` | q | dot | xdot | exit 1 | exit 1 / exit 1 | 143 | 143 | 0 / 0 | unchanged | native-only 10, head-only 3 |
| `1676` | q | dot | plain | exit 1 | exit 1 / exit 1 | 34 | 34 | 0 / 0 | unchanged | native-only 10, head-only 3 |
| `1676` | q | dot | json | exit 1 | exit 1 / exit 1 | 1301 | 1301 | 0 / 0 | unchanged | native-only 10, head-only 3 |
| `1676` | q | dot | cmapx | exit 1 | exit 1 / exit 1 | 2 | 2 | 0 / 0 | unchanged | native-only 10, head-only 3 |
| `graphs-Latin1` |  | dot | svg | ok | ok / ok | 6 | 6 | 0 / 0 | unchanged | equal |
| `graphs-Latin1` |  | dot | dot | ok | ok / ok | 2 | 0 | 0 / 0 | **equal** | equal |
| `graphs-Latin1` |  | dot | xdot | ok | ok / ok | 2 | 0 | 0 / 0 | **equal** | equal |
| `graphs-Latin1` |  | dot | plain | ok | ok / ok | 0 | 0 | 0 / 0 | equal (was equal) | equal |
| `graphs-Latin1` |  | dot | json | ok | ok / ok | 50 | 50 | 0 / 0 | unchanged | equal |
| `graphs-Latin1` |  | dot | cmapx | ok | ok / ok | 0 | 0 | 0 / 0 | equal (was equal) | equal |
| `graphs-b34` |  | dot | svg | ok | ok / ok | 6 | 6 | 0 / 0 | unchanged | equal |
| `graphs-b34` |  | dot | dot | ok | ok / ok | 2 | 0 | 0 / 0 | **equal** | equal |
| `graphs-b34` |  | dot | xdot | ok | ok / ok | 2 | 0 | 0 / 0 | **equal** | equal |
| `graphs-b34` |  | dot | plain | ok | ok / ok | 0 | 0 | 0 / 0 | equal (was equal) | equal |
| `graphs-b34` |  | dot | json | ok | ok / ok | 758 | 758 | 0 / 0 | unchanged | equal |
| `graphs-b34` |  | dot | cmapx | ok | ok / ok | 0 | 0 | 0 / 0 | equal (was equal) | equal |
| `graphs-b56` |  | dot | svg | ok | ok / ok | 6 | 6 | 0 / 0 | unchanged | equal |
| `graphs-b56` |  | dot | dot | ok | ok / ok | 14 | 0 | 0 / 0 | **equal** | equal |
| `graphs-b56` |  | dot | xdot | ok | ok / ok | 14 | 0 | 0 / 0 | **equal** | equal |
| `graphs-b56` |  | dot | plain | ok | ok / ok | 4 | 0 | 0 / 0 | **equal** | equal |
| `graphs-b56` |  | dot | json | ok | ok / ok | 1113 | 1113 | 0 / 0 | unchanged | equal |
| `graphs-b56` |  | dot | cmapx | ok | ok / ok | 0 | 0 | 0 / 0 | equal (was equal) | equal |
| `graphs-b60` |  | dot | svg | ok | ok / ok | 6 | 6 | 0 / 0 | unchanged | equal |
| `graphs-b60` |  | dot | dot | ok | ok / ok | 2 | 0 | 0 / 0 | **equal** | equal |
| `graphs-b60` |  | dot | xdot | ok | ok / ok | 2 | 0 | 0 / 0 | **equal** | equal |
| `graphs-b60` |  | dot | plain | ok | ok / ok | 0 | 0 | 0 / 0 | equal (was equal) | equal |
| `graphs-b60` |  | dot | json | ok | ok / ok | 72 | 72 | 0 / 0 | unchanged | equal |
| `graphs-b60` |  | dot | cmapx | ok | ok / ok | 0 | 0 | 0 / 0 | equal (was equal) | equal |
| `share-Latin1` |  | dot | svg | ok | ok / ok | 6 | 6 | 0 / 0 | unchanged | equal |
| `share-Latin1` |  | dot | dot | ok | ok / ok | 2 | 0 | 0 / 0 | **equal** | equal |
| `share-Latin1` |  | dot | xdot | ok | ok / ok | 2 | 0 | 0 / 0 | **equal** | equal |
| `share-Latin1` |  | dot | plain | ok | ok / ok | 0 | 0 | 0 / 0 | equal (was equal) | equal |
| `share-Latin1` |  | dot | json | ok | ok / ok | 58 | 58 | 0 / 0 | same count | equal |
| `share-Latin1` |  | dot | cmapx | ok | ok / ok | 0 | 0 | 0 / 0 | equal (was equal) | equal |
| `windows-Latin1` |  | dot | svg | ok | ok / ok | 6 | 6 | 0 / 0 | unchanged | equal |
| `windows-Latin1` |  | dot | dot | ok | ok / ok | 2 | 0 | 0 / 0 | **equal** | equal |
| `windows-Latin1` |  | dot | xdot | ok | ok / ok | 2 | 0 | 0 / 0 | **equal** | equal |
| `windows-Latin1` |  | dot | plain | ok | ok / ok | 0 | 0 | 0 / 0 | equal (was equal) | equal |
| `windows-Latin1` |  | dot | json | ok | ok / ok | 58 | 58 | 0 / 0 | same count | equal |
| `windows-Latin1` |  | dot | cmapx | ok | ok / ok | 0 | 0 | 0 / 0 | equal (was equal) | equal |

## Seven other engines, xdot and plain (applicable ids)

| id | q | engine | format | native | port run (base / head) | diff lines, base | diff lines, head | lost (aligned / by content) | result | stderr, head against native |
|---|---|---|---|---|---|---:|---:|---:|---|---|
| `tree-graphs-directed-Latin1` |  | neato | xdot | ok | ok / ok | 2 | 0 | 0 / 0 | **equal** | equal |
| `tree-graphs-directed-Latin1` |  | neato | plain | ok | ok / ok | 0 | 0 | 0 / 0 | equal (was equal) | equal |
| `tree-graphs-directed-Latin1` |  | fdp | xdot | ok | ok / ok | 2 | 0 | 0 / 0 | **equal** | equal |
| `tree-graphs-directed-Latin1` |  | fdp | plain | ok | ok / ok | 0 | 0 | 0 / 0 | equal (was equal) | equal |
| `tree-graphs-directed-Latin1` |  | sfdp | xdot | ok | ok / ok | 2 | 0 | 0 / 0 | **equal** | equal |
| `tree-graphs-directed-Latin1` |  | sfdp | plain | ok | ok / ok | 0 | 0 | 0 / 0 | equal (was equal) | equal |
| `tree-graphs-directed-Latin1` |  | twopi | xdot | ok | ok / ok | 2 | 0 | 0 / 0 | **equal** | equal |
| `tree-graphs-directed-Latin1` |  | twopi | plain | ok | ok / ok | 0 | 0 | 0 / 0 | equal (was equal) | equal |
| `tree-graphs-directed-Latin1` |  | circo | xdot | ok | ok / ok | 2 | 0 | 0 / 0 | **equal** | equal |
| `tree-graphs-directed-Latin1` |  | circo | plain | ok | ok / ok | 0 | 0 | 0 / 0 | equal (was equal) | equal |
| `tree-graphs-directed-Latin1` |  | osage | xdot | ok | ok / ok | 2 | 0 | 0 / 0 | **equal** | equal |
| `tree-graphs-directed-Latin1` |  | osage | plain | ok | ok / ok | 0 | 0 | 0 / 0 | equal (was equal) | equal |
| `tree-graphs-directed-Latin1` |  | patchwork | xdot | ok | ok / ok | 2 | 0 | 0 / 0 | **equal** | equal |
| `tree-graphs-directed-Latin1` |  | patchwork | plain | ok | ok / ok | 0 | 0 | 0 / 0 | equal (was equal) | equal |
| `1367` |  | neato | xdot | ok | ok / ok | 2 | 0 | 0 / 0 | **equal** | native-only 3, head-only 0 |
| `1367` |  | neato | plain | ok | ok / ok | 2 | 0 | 0 / 0 | **equal** | native-only 3, head-only 0 |
| `1367` |  | fdp | xdot | ok | ok / ok | 2 | 0 | 0 / 0 | **equal** | native-only 3, head-only 0 |
| `1367` |  | fdp | plain | ok | ok / ok | 2 | 0 | 0 / 0 | **equal** | native-only 3, head-only 0 |
| `1367` |  | sfdp | xdot | ok | ok / ok | 418 | 418 | 0 / 0 | same count | native-only 3, head-only 0 |
| `1367` |  | sfdp | plain | ok | ok / ok | 94 | 94 | 0 / 0 | same count | native-only 3, head-only 0 |
| `1367` |  | twopi | xdot | ok | ok / ok | 2 | 0 | 0 / 0 | **equal** | native-only 3, head-only 0 |
| `1367` |  | twopi | plain | ok | ok / ok | 8 | 6 | 0 / 0 | toward | native-only 3, head-only 0 |
| `1367` |  | circo | xdot | ok | ok / ok | 2 | 0 | 0 / 0 | **equal** | native-only 3, head-only 0 |
| `1367` |  | circo | plain | ok | ok / ok | 2 | 0 | 0 / 0 | **equal** | native-only 3, head-only 0 |
| `1367` |  | osage | xdot | ok | ok / ok | 2 | 0 | 0 / 0 | **equal** | native-only 3, head-only 0 |
| `1367` |  | osage | plain | ok | ok / ok | 2 | 0 | 0 / 0 | **equal** | native-only 3, head-only 0 |
| `1367` |  | patchwork | xdot | ok | ok / ok | 2 | 0 | 0 / 0 | **equal** | equal |
| `1367` |  | patchwork | plain | ok | ok / ok | 2 | 0 | 0 / 0 | **equal** | equal |
| `1472` |  | neato | xdot | ok | ok / ok | 1746 | 0 | 0 / 0 | **equal** | equal |
| `1472` |  | neato | plain | ok | ok / ok | 580 | 0 | 0 / 0 | **equal** | equal |
| `1472` |  | fdp | xdot | ok | ok / ok | 1810 | 1802 | 0 / 0 | toward | equal |
| `1472` |  | fdp | plain | ok | ok / ok | 580 | 580 | 0 / 0 | same count | equal |
| `1472` |  | sfdp | xdot | ok | ok / ok | 1746 | 1738 | 0 / 0 | toward | equal |
| `1472` |  | sfdp | plain | ok | ok / ok | 580 | 580 | 0 / 0 | same count | equal |
| `1472` |  | twopi | xdot | ok | ok / ok | 54 | 0 | 0 / 0 | **equal** | equal |
| `1472` |  | twopi | plain | ok | ok / ok | 24 | 0 | 0 / 0 | **equal** | equal |
| `1472` |  | circo | xdot | ok | ok / ok | 1746 | 0 | 0 / 0 | **equal** | equal |
| `1472` |  | circo | plain | ok | ok / ok | 580 | 0 | 0 / 0 | **equal** | equal |
| `1472` |  | osage | xdot | ok | ok / ok | 1810 | 0 | 0 / 0 | **equal** | equal |
| `1472` |  | osage | plain | ok | ok / ok | 580 | 0 | 0 / 0 | **equal** | equal |
| `1472` |  | patchwork | xdot | ok | ok / ok | 34 | 10 | 0 / 0 | toward | equal |
| `1472` |  | patchwork | plain | ok | ok / ok | 10 | 0 | 0 / 0 | **equal** | equal |
| `graphs-Latin1` |  | neato | xdot | ok | ok / ok | 2 | 0 | 0 / 0 | **equal** | equal |
| `graphs-Latin1` |  | neato | plain | ok | ok / ok | 0 | 0 | 0 / 0 | equal (was equal) | equal |
| `graphs-Latin1` |  | fdp | xdot | ok | ok / ok | 2 | 0 | 0 / 0 | **equal** | equal |
| `graphs-Latin1` |  | fdp | plain | ok | ok / ok | 0 | 0 | 0 / 0 | equal (was equal) | equal |
| `graphs-Latin1` |  | sfdp | xdot | ok | ok / ok | 2 | 0 | 0 / 0 | **equal** | equal |
| `graphs-Latin1` |  | sfdp | plain | ok | ok / ok | 0 | 0 | 0 / 0 | equal (was equal) | equal |
| `graphs-Latin1` |  | twopi | xdot | ok | ok / ok | 2 | 0 | 0 / 0 | **equal** | equal |
| `graphs-Latin1` |  | twopi | plain | ok | ok / ok | 0 | 0 | 0 / 0 | equal (was equal) | equal |
| `graphs-Latin1` |  | circo | xdot | ok | ok / ok | 2 | 0 | 0 / 0 | **equal** | equal |
| `graphs-Latin1` |  | circo | plain | ok | ok / ok | 0 | 0 | 0 / 0 | equal (was equal) | equal |
| `graphs-Latin1` |  | osage | xdot | ok | ok / ok | 2 | 0 | 0 / 0 | **equal** | equal |
| `graphs-Latin1` |  | osage | plain | ok | ok / ok | 0 | 0 | 0 / 0 | equal (was equal) | equal |
| `graphs-Latin1` |  | patchwork | xdot | ok | ok / ok | 2 | 0 | 0 / 0 | **equal** | equal |
| `graphs-Latin1` |  | patchwork | plain | ok | ok / ok | 0 | 0 | 0 / 0 | equal (was equal) | equal |
| `graphs-b34` |  | neato | xdot | ok | ok / ok | 2 | 0 | 0 / 0 | **equal** | equal |
| `graphs-b34` |  | neato | plain | ok | ok / ok | 0 | 0 | 0 / 0 | equal (was equal) | equal |
| `graphs-b34` |  | fdp | xdot | ok | ok / ok | 2 | 0 | 0 / 0 | **equal** | equal |
| `graphs-b34` |  | fdp | plain | ok | ok / ok | 0 | 0 | 0 / 0 | equal (was equal) | equal |
| `graphs-b34` |  | sfdp | xdot | ok | ok / ok | 2 | 0 | 0 / 0 | **equal** | equal |
| `graphs-b34` |  | sfdp | plain | ok | ok / ok | 0 | 0 | 0 / 0 | equal (was equal) | equal |
| `graphs-b34` |  | twopi | xdot | ok | ok / ok | 2 | 0 | 0 / 0 | **equal** | equal |
| `graphs-b34` |  | twopi | plain | ok | ok / ok | 0 | 0 | 0 / 0 | equal (was equal) | equal |
| `graphs-b34` |  | circo | xdot | ok | ok / ok | 2 | 0 | 0 / 0 | **equal** | equal |
| `graphs-b34` |  | circo | plain | ok | ok / ok | 0 | 0 | 0 / 0 | equal (was equal) | equal |
| `graphs-b34` |  | osage | xdot | ok | ok / ok | 2 | 0 | 0 / 0 | **equal** | equal |
| `graphs-b34` |  | osage | plain | ok | ok / ok | 0 | 0 | 0 / 0 | equal (was equal) | equal |
| `graphs-b34` |  | patchwork | xdot | ok | ok / ok | 2 | 0 | 0 / 0 | **equal** | equal |
| `graphs-b34` |  | patchwork | plain | ok | ok / ok | 0 | 0 | 0 / 0 | equal (was equal) | equal |
| `graphs-b56` |  | neato | xdot | ok | ok / ok | 14 | 0 | 0 / 0 | **equal** | equal |
| `graphs-b56` |  | neato | plain | ok | ok / ok | 4 | 0 | 0 / 0 | **equal** | equal |
| `graphs-b56` |  | fdp | xdot | ok | ok / ok | 14 | 0 | 0 / 0 | **equal** | equal |
| `graphs-b56` |  | fdp | plain | ok | ok / ok | 4 | 0 | 0 / 0 | **equal** | equal |
| `graphs-b56` |  | sfdp | xdot | ok | ok / ok | 98 | 84 | 0 / 0 | toward | equal |
| `graphs-b56` |  | sfdp | plain | ok | ok / ok | 38 | 34 | 0 / 0 | toward | equal |
| `graphs-b56` |  | twopi | xdot | ok | ok / ok | 14 | 0 | 0 / 0 | **equal** | equal |
| `graphs-b56` |  | twopi | plain | ok | ok / ok | 4 | 0 | 0 / 0 | **equal** | equal |
| `graphs-b56` |  | circo | xdot | ok | ok / ok | 14 | 0 | 0 / 0 | **equal** | equal |
| `graphs-b56` |  | circo | plain | ok | ok / ok | 4 | 0 | 0 / 0 | **equal** | equal |
| `graphs-b56` |  | osage | xdot | ok | ok / ok | 14 | 0 | 0 / 0 | **equal** | equal |
| `graphs-b56` |  | osage | plain | ok | ok / ok | 4 | 0 | 0 / 0 | **equal** | equal |
| `graphs-b56` |  | patchwork | xdot | ok | ok / ok | 14 | 0 | 0 / 0 | **equal** | equal |
| `graphs-b56` |  | patchwork | plain | ok | ok / ok | 0 | 0 | 0 / 0 | equal (was equal) | equal |
| `graphs-b60` |  | neato | xdot | ok | ok / ok | 2 | 0 | 0 / 0 | **equal** | equal |
| `graphs-b60` |  | neato | plain | ok | ok / ok | 0 | 0 | 0 / 0 | equal (was equal) | equal |
| `graphs-b60` |  | fdp | xdot | ok | ok / ok | 2 | 0 | 0 / 0 | **equal** | equal |
| `graphs-b60` |  | fdp | plain | ok | ok / ok | 0 | 0 | 0 / 0 | equal (was equal) | equal |
| `graphs-b60` |  | sfdp | xdot | ok | ok / ok | 2 | 0 | 0 / 0 | **equal** | equal |
| `graphs-b60` |  | sfdp | plain | ok | ok / ok | 0 | 0 | 0 / 0 | equal (was equal) | equal |
| `graphs-b60` |  | twopi | xdot | ok | ok / ok | 2 | 0 | 0 / 0 | **equal** | equal |
| `graphs-b60` |  | twopi | plain | ok | ok / ok | 0 | 0 | 0 / 0 | equal (was equal) | equal |
| `graphs-b60` |  | circo | xdot | ok | ok / ok | 2 | 0 | 0 / 0 | **equal** | equal |
| `graphs-b60` |  | circo | plain | ok | ok / ok | 0 | 0 | 0 / 0 | equal (was equal) | equal |
| `graphs-b60` |  | osage | xdot | ok | ok / ok | 2 | 0 | 0 / 0 | **equal** | equal |
| `graphs-b60` |  | osage | plain | ok | ok / ok | 0 | 0 | 0 / 0 | equal (was equal) | equal |
| `graphs-b60` |  | patchwork | xdot | ok | ok / ok | 2 | 0 | 0 / 0 | **equal** | equal |
| `graphs-b60` |  | patchwork | plain | ok | ok / ok | 0 | 0 | 0 / 0 | equal (was equal) | equal |
| `share-Latin1` |  | neato | xdot | ok | ok / ok | 2 | 0 | 0 / 0 | **equal** | equal |
| `share-Latin1` |  | neato | plain | ok | ok / ok | 0 | 0 | 0 / 0 | equal (was equal) | equal |
| `share-Latin1` |  | fdp | xdot | ok | ok / ok | 2 | 0 | 0 / 0 | **equal** | equal |
| `share-Latin1` |  | fdp | plain | ok | ok / ok | 0 | 0 | 0 / 0 | equal (was equal) | equal |
| `share-Latin1` |  | sfdp | xdot | ok | ok / ok | 2 | 0 | 0 / 0 | **equal** | equal |
| `share-Latin1` |  | sfdp | plain | ok | ok / ok | 0 | 0 | 0 / 0 | equal (was equal) | equal |
| `share-Latin1` |  | twopi | xdot | ok | ok / ok | 2 | 0 | 0 / 0 | **equal** | equal |
| `share-Latin1` |  | twopi | plain | ok | ok / ok | 0 | 0 | 0 / 0 | equal (was equal) | equal |
| `share-Latin1` |  | circo | xdot | ok | ok / ok | 2 | 0 | 0 / 0 | **equal** | equal |
| `share-Latin1` |  | circo | plain | ok | ok / ok | 0 | 0 | 0 / 0 | equal (was equal) | equal |
| `share-Latin1` |  | osage | xdot | ok | ok / ok | 2 | 0 | 0 / 0 | **equal** | equal |
| `share-Latin1` |  | osage | plain | ok | ok / ok | 0 | 0 | 0 / 0 | equal (was equal) | equal |
| `share-Latin1` |  | patchwork | xdot | ok | ok / ok | 2 | 0 | 0 / 0 | **equal** | equal |
| `share-Latin1` |  | patchwork | plain | ok | ok / ok | 0 | 0 | 0 / 0 | equal (was equal) | equal |
| `windows-Latin1` |  | neato | xdot | ok | ok / ok | 2 | 0 | 0 / 0 | **equal** | equal |
| `windows-Latin1` |  | neato | plain | ok | ok / ok | 0 | 0 | 0 / 0 | equal (was equal) | equal |
| `windows-Latin1` |  | fdp | xdot | ok | ok / ok | 2 | 0 | 0 / 0 | **equal** | equal |
| `windows-Latin1` |  | fdp | plain | ok | ok / ok | 0 | 0 | 0 / 0 | equal (was equal) | equal |
| `windows-Latin1` |  | sfdp | xdot | ok | ok / ok | 2 | 0 | 0 / 0 | **equal** | equal |
| `windows-Latin1` |  | sfdp | plain | ok | ok / ok | 0 | 0 | 0 / 0 | equal (was equal) | equal |
| `windows-Latin1` |  | twopi | xdot | ok | ok / ok | 2 | 0 | 0 / 0 | **equal** | equal |
| `windows-Latin1` |  | twopi | plain | ok | ok / ok | 0 | 0 | 0 / 0 | equal (was equal) | equal |
| `windows-Latin1` |  | circo | xdot | ok | ok / ok | 2 | 0 | 0 / 0 | **equal** | equal |
| `windows-Latin1` |  | circo | plain | ok | ok / ok | 0 | 0 | 0 / 0 | equal (was equal) | equal |
| `windows-Latin1` |  | osage | xdot | ok | ok / ok | 2 | 0 | 0 / 0 | **equal** | equal |
| `windows-Latin1` |  | osage | plain | ok | ok / ok | 0 | 0 | 0 / 0 | equal (was equal) | equal |
| `windows-Latin1` |  | patchwork | xdot | ok | ok / ok | 2 | 0 | 0 / 0 | **equal** | equal |
| `windows-Latin1` |  | patchwork | plain | ok | ok / ok | 0 | 0 | 0 / 0 | equal (was equal) | equal |

## Notes

- **`1489` json, lost 4 / 0.** The four lines are `"rank": "same",` and `"rank": "max",`, which the document repeats many times; the two alignments pair different copies. By content nothing is lost and 83 more native lines match (`multiset lost 0, gained 83`). Not a loss.
- **stderr, applicable ids.** Equal to native on every dot row. On the other engines only `1367` differs (six of the seven), on base too: native prints three `no position for edge with label` warnings the port does not have (issue #243).
- **stderr, quarantined ids.** The head gains native's `Invalid … UTF8 found in input of graph …` line on `1308_1`, `1474` and `1489`. What stays native-only comes from text after the first graph: `dot` reads every graph in the file and reports the syntax error it meets there, while `parse` reads one graph. `1494` and `1676` are unchanged from base (the port stops at a syntax error native recovers from by reading the next graph).
- **cmapx.** The map worker renders twice (cmapx, then imap), so its stderr is compared per render.
- **Native `fdp` on `1472` is not stable from run to run.** Sixteen runs of the carried oracle with one environment gave two `-Tplain` outputs (11 and 5 runs; 25430 and 25462 bytes) and two `-Txdot` outputs (10 and 6); `neato`, `sfdp` and `dot` gave one each. Each row here compares base and head with the one native run it made, so its counts are consistent, but the `1472` `fdp` counts can differ between survey runs.
- **Valid UTF-8 (stop 5).** `worker-compare.sh`, all six workers, base tree against head, stdout and stderr byte-identical: `graphs/russian.gv` dot, `925.dot` dot, `graphs/url.gv` dot, `graphs/japanese.gv` neato, `doc/neato/process.dot` neato (30 worker runs). Gate 5 adds 1920 identical bundle jobs on the 48 smoke ids whose input is valid UTF-8.
- **Walker verdicts** (`walker-verdicts.ts`, each walk's own comparator, in `walker-verdicts.tsv`): `1367` svg, `share-Latin1` and `windows-Latin1` json on all eight engines, and `graphs-b56` plain and plain-ext on seven engines all go from diverged on base to pass on head. Their accepted entries are retired.
