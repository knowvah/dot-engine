<!-- SPDX-License-Identifier: EPL-2.0 -->

# Batch 1: the port

The MR keeps the three fixes together because the third draws correctly only with the other two, so
they are one task and one commit.

| ID | Description | Agent | Writes | Depends On | Done |
|---|---|---|---|---|---|
| [T1](T1-three-fixes.md) | Patches 0004, 0005 and 0006 with their tests | inline | `splines-clip.ts`, `classify.ts`, `cluster.ts`, `conc.ts`, their tests, `concentrate-5212.test.ts` | — | [x] |
