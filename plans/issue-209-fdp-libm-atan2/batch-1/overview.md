<!-- SPDX-License-Identifier: EPL-2.0 -->

# Batch 1: the model

One task. It adds a module with no caller, so outputs cannot change; gate 5 is not
needed for this batch (T2 runs it over the whole mission).

| ID | Description | Agent | Writes | Depends On | Done |
|---|---|---|---|---|---|
| [T1](T1-libm-atan2-model.md) | Correctly rounded `libmAtan2` with fixture and sample proof | inline | `src/common/libm-atan2{,.test}.ts`, `test/helpers/atan2-vectors.ts` | — | [x] |
