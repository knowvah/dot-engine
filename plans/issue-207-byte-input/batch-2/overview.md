# Batch 2: C's byte scan, and the harness

Sequential: T4's checks need T3's port.

| Task | Commit | Status |
|---|---|---|
| [T3](T3-entity-byte-scan.md) `htmlEntityUTF8` byte scan, `latin1ToUTF8`, charset dispatch | `fix(T3): …` | [x] |
| [T4](T4-harness-bytes.md) harness reads bytes, writes `encodeBytes` | `test(T4): …` | [x] |

Exit: gates 1-4 green; `1472` meets the README's done-when through the T4
workers.
