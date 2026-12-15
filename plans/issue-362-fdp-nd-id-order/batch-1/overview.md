<!-- SPDX-License-Identifier: EPL-2.0 -->

# Batch 1: comments, `portName`, tests

The port already orders derived nodes as 16.1.3 does
([AD-1](../decisions.md#ad-1-no-ordering-change)). This batch replaces the pointer-order
comments with the `ND_id` rule, traces `portName`, and pins the behaviour with tests.

| ID | Description | Agent | Writes | Depends On | Done |
|---|---|---|---|---|---|
| [T1](T1-nd-id-docs-and-tests.md) | `ND_id` comments in `derive.ts` and `ports.ts`; `portName`; id and 2879 tests | inline | `src/layout/fdp/derive.ts`, `src/layout/fdp/ports.ts`, `src/layout/fdp/derive.branch.test.ts`, `src/layout/fdp/fdp-head-parity.test.ts` | the brief commit | [x] |

Inline: one small task whose facts are in the brief. A subagent would add a handoff and
nothing in parallel.
