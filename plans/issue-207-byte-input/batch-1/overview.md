# Batch 1: the byte model

Sequential: T2 uses T1's primitive.

| Task | Commit | Status |
|---|---|---|
| [T1](T1-byte-string.md) byte-string primitive at every byte site | `refactor(T1): …` | [x] |
| [T2](T2-parse-bytes-adr.md) `parse(Uint8Array)`, `encodeBytes`, ADR-0005 | `feat(T2): …` | [x] |

Exit: gates 1-4 green after each task; no output changes for string input
(stop 4).
