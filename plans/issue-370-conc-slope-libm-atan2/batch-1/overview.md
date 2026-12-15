<!-- SPDX-License-Identifier: EPL-2.0 -->

# Batch 1: the model in concSlope

| ID | Description | Agent | Writes | Depends On | Done |
|---|---|---|---|---|---|
| T1 | [`concSlope` calls `libmAtan2`; tests red first](T1-conc-slope-model.md) | inline | `src/common/splines-path-shared{,.test}.ts`, `src/layout/dot/conc-slope-2764.test.ts`, `src/common/libm-atan2.ts` (comment) | — | [x] |

One task, inline: four call swaps and their tests are smaller than a subagent brief.
