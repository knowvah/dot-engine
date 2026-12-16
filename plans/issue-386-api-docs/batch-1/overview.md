<!-- SPDX-License-Identifier: EPL-2.0 -->

# Batch 1: helper, corrections, readGraph, exports, samples

All tasks run in order, inline. Each one edits `api.md` or `types.md` (the
same files), so none can run in parallel. Each check is seen red on the base
pages first (T1's base worktree), and is committed green.

| ID | Description | Agent | Writes | Depends On | Done |
|---|---|---|---|---|---|
| T1 | Brief commit; shared test helper; fence-mirror tool; base worktree | inline | see [T1](T1-helper-mirror.md#write-set) | — | [x] |
| T2 | Signature check (red); fix the wrong signatures and the `src/index.ts` comment | inline | see [T2](T2-signatures.md#write-set) | T1 | [x] |
| T3 | Document `readGraph` and byte input | inline | see [T3](T3-readgraph-bytes.md#write-set) | T2 | [x] |
| T4 | Export-coverage check (red); document the remaining six types | inline | see [T4](T4-exports.md#write-set) | T3 | [x] |
| T5 | Sample check (red); fix or mark the failing samples | inline | see [T5](T5-samples.md#write-set) | T4 | [x] |

Exit: the three new tests pass, translation-lint passes, gates 1 and 2 are
green, and each check's red run on the base is in the journal.
