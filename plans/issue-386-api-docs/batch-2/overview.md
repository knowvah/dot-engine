<!-- SPDX-License-Identifier: EPL-2.0 -->

# Batch 2: source comments, typedoc check, gates

T6 and T7 write disjoint `src/` files, but T7's typedoc test needs both done,
and each task is short. So run them in order, inline: a parallel split would
save minutes and cost a second agent's context.

| ID | Description | Agent | Writes | Depends On | Done |
|---|---|---|---|---|---|
| T6 | Comment the api-layer members (geometry, builder, read-graph) | inline | see [T6](T6-comments-api.md#write-set) | T5 | [x] |
| T7 | Comment the remaining members; typedoc check (red, then green) | inline | see [T7](T7-comments-rest-typedoc.md#write-set) | T6 | [x] |
| T8 | Follow-up issues, docs build, gates 1–6, journals, squash | inline | see [T8](T8-gates-squash.md#write-set) | T7 | [x] |

Exit: typedoc reports 0 undocumented members, gates 1–6 and `docs:build` are
recorded, and the mission is one commit.
