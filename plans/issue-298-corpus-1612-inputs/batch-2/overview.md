# Batch 2: upstream pins, docs, gates

T3 pins the two upstream fixes with tests; T4 updates the English
`docs/known-divergences.md` from T2's measurements; T5 runs the gates and squashes.
T3 depends on nothing in batch 1, but all three run inline, in order: T4 needs
T2's first errors, T5 needs everything.

| ID | Description | Agent | Writes | Depends On | Done |
|---|---|---|---|---|---|
| T3 | `test_2874` pin (two sources) and a `buildRanksFindStart` empty-`nlist` check | inline | see [T3](T3-upstream-pins.md#write-set) | — | [x] |
| T4 | Admitted ids, pending-port rows and render-skip rows in `docs/known-divergences.md` | inline | see [T4](T4-docs.md#write-set) | T2 | [x] |
| T5 | Gates 1–6, journals, squash, issue comment | inline | see [T5](T5-gates-squash.md#write-set) | T1–T4 | [x] |
