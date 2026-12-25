# Batch 1: carry the patches, port them

In order, inline. T2's tests use values that the oracle in T1's record gives.

| ID | Description | Agent | Writes | Depends On | Done |
|---|---|---|---|---|---|
| T1 | Carry patches 0027 and 0028 | inline | [T1](T1-carry-patches.md#write-set) | — | [x] |
| T2 | Port both commits and the MR's C test | inline | [T2](T2-port.md#write-set) | T1 | [x] |

Exit: typecheck is clean, and the only failing tests are the 8 that
[T3](../batch-2/T3-pinned-tests.md) lists.
