# Batch 2: upstream pins, docs, gates

T3 pins the inline upstream tests. T4 updates the English docs from T2's
classification and comments on #311 and #399. T5 runs the gates and squashes.
T3 depends on nothing in batch 1, but all three run inline and in order: T4 needs
T2's rows, and T5 needs everything.

| ID | Description | Agent | Writes | Depends On | Done |
|---|---|---|---|---|---|
| T3 | Five pins: `test_2869`, `test_2884`, `test_2875`, `test_2876`, `test_2879` | inline | see [T3](T3-upstream-pins.md#write-set) | — | [x] |
| T4 | `docs/known-divergences.md`; comments on #311 and #399 | inline | see [T4](T4-docs.md#write-set) | T2 | [x] |
| T5 | Gates 1–6, journals, summary, squash, comment on #357 | inline | see [T5](T5-gates-squash.md#write-set) | T1–T4 | [x] |
