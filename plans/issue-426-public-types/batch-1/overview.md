<!-- SPDX-License-Identifier: EPL-2.0 -->

# Batch 1: labels, enums, comments

In order, inline. T1 goes first so that its output check runs on a small diff. T2 and T3 write
different files, but one agent does both.

| ID | Description | Agent | Writes | Depends On | Done |
|---|---|---|---|---|---|
| T1 | `renderEdge` emits the labels; renderers draw in `beginEdge` | inline | see [T1](T1-edge-labels.md#write-set) | — | [x] |
| T2 | Plain enums, `obj-state.ts`, comments in `src/gvc` | inline | see [T2](T2-gvc-types.md#write-set) | T1 | [x] |
| T3 | Comments on the model, colour, arrow, xdot and debug types | inline | see [T3](T3-comments.md#write-set) | — | [x] |
