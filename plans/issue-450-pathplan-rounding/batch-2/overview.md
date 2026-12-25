# Batch 2: re-capture, ledger, gates

T3 and T4 write different files, but both are small: do them in order, inline.

| ID | Description | Agent | Writes | Depends On | Done |
|---|---|---|---|---|---|
| T3 | Re-capture tests and references that pin the old failure | inline | [T3](T3-pinned-tests.md#write-set) | T2 | [x] |
| T4 | Retire accepted entries, update rosters and ledger | inline | [T4](T4-ledger.md#write-set) | T2 | [x] |
| T5 | Gates 1–6, journals, issue comment, squash | inline | [T5](T5-gates-squash.md#write-set) | T3, T4 | [x] |
