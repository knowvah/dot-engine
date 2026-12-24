<!-- SPDX-License-Identifier: EPL-2.0 -->

# Batch 1: comments, docs, exports, finish

Four tasks, in order, inline. T1 and T2 come first so that T3's stricter
checks pass in the same commit that adds the exports. Every commit is green.

| ID | Description | Agent | Writes | Depends On | Done |
|---|---|---|---|---|---|
| T1 | Comment the undocumented interface members | inline | `src/errors.ts`, `src/gvc/context.ts`, `src/async/sanitize.ts`, `src/xdot/types.ts` | — | [x] |
| T2 | Name the 19 types in the API guide | inline | `docs-site/guide/api.md`, `docs-site/guide/types.md` | T1 | [x] |
| T3 | Export the 19 types and turn the checks on | inline | see [T3](T3-exports.md#write-set) | T1, T2 | [x] |
| T4 | ADR amendment, ruling issue, gates, journals, squash | inline | see [T4](T4-finish.md#write-set) | T3 | [x] |
