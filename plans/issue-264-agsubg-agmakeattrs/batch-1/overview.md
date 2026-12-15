<!-- SPDX-License-Identifier: EPL-2.0 -->

# Batch 1: the port

| ID | Description | Agent | Writes | Depends On | Done |
|---|---|---|---|---|---|
| [T1](T1-agsubg-copy.md) | `agsubg` copies the parent's graph attributes; builder setters; projection marks | inline | `cgraph-ops.ts`, `graph-attr-syms.ts`, `parser/builder.ts`, `api/builder.ts`, `pack-components.ts`, tests, fixtures | — | [x] |

One task: the model change and the builder setters must land together, or the existing
`dot-v05-builder` test breaks (decisions AD-3).
