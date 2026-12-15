<!-- SPDX-License-Identifier: EPL-2.0 -->

# Batch 1: goldens and comments

The port's behaviour is already correct ([AD-1](../decisions.md#ad-1-no-behaviour-change)).
This batch pins it to native 16.1.3 and corrects the comments that say native crashes.

| ID | Description | Agent | Writes | Depends On | Done |
|---|---|---|---|---|---|
| [T1](T1-text-op-goldens.md) | two text-op goldens with native refs; comments in `emit-xdot.ts` and `draw-replay.test.ts` | inline | `src/gvc/emit-xdot.ts`, `test/golden/draw-replay.test.ts`, 2 inputs, 4 refs | — | [x] |

Inline: one small task, and its facts are in this session's context.
