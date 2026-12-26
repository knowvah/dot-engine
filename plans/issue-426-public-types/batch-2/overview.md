<!-- SPDX-License-Identifier: EPL-2.0 -->

# Batch 2: docs, exports, finish

In order, inline. T4 comes first so that T5's stricter checks pass in the commit
that adds the exports. Every commit is green.

| ID | Description | Agent | Writes | Depends On | Done |
|---|---|---|---|---|---|
| T4 | Guide, README and ADR-0007 | inline | `docs-site/guide/{api,types}.md`, `README.md`, `docs/adr/0007-read-graph-api.md` | T1 | [x] |
| T5 | Export the 48 and turn the checks on | inline | see [T5](T5-exports.md#write-set) | T2, T3, T4 | [x] |
| T6 | Gates, journals, comment, squash | inline | see [T6](T6-finish.md#write-set) | T5 | [x] |
