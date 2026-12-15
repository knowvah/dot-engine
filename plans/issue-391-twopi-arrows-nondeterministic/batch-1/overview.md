<!-- SPDX-License-Identifier: EPL-2.0 -->

# Batch 1: pin, then re-walk

The tasks run in order, one at a time (the parallelism test is not met: T2 needs
T1's pin file and probe).

| ID | Description | Agent | Writes | Depends On | Done |
|---|---|---|---|---|---|
| T1 | Pin list and probe precedence, with tests | inline | `test/corpus/oracle-nondeterministic.json`, `test/corpus/oracle-nondeterminism.ts`, `test/corpus/oracle-nondeterminism.test.ts` | — | [x] |
| T2 | Re-walk the five rows, splice them in, regenerate the dashboards, add the fitness test | inline | `test/corpus/parity-twopi.jsonl`, `test/corpus/parity-twopi.json`, `test/corpus/PARITY-twopi.md`, `test/corpus/PARITY.md`, `test/corpus/oracle-pins.test.ts` | T1 | [x] |

Specs: [T1](T1-pin-and-probe.md), [T2](T2-rewalk-rows.md).
