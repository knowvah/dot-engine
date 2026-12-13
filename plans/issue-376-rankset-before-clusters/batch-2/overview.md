<!-- SPDX-License-Identifier: EPL-2.0 -->

# Batch 2: what relied on the broken layouts

T2 and T3 write different files, but run them in order in one session: both are small.

| ID | Description | Agent | Writes | Depends On | Done |
|---|---|---|---|---|---|
| [T2](T2-repair-tests.md) | Give the abort tests a new trigger; pin the new native outputs | inline | six test files, three source comments | T1 | [x] |
| [T3](T3-docs-and-rosters.md) | U2 row, A4 text, render-skip tables and their roster test | inline | `docs/known-divergences.md`, `known-divergences-examples.test.ts`, two agent notes | T1 | [x] |
