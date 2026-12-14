<!-- SPDX-License-Identifier: EPL-2.0 -->

# Batch 1: the port and its record

| ID | Description | Agent | Writes | Depends On | Done |
|---|---|---|---|---|---|
| [T1](T1-parse-string.md) | `parseString`'s copy loop as 16.1.3 has it, tests | inline | `src/xdot/parse.ts`, `src/xdot/parse-string-bytes.test.ts`, `harness/` | — | [x] |
| [T2](T2-docs.md) | A16, the #361 row, ADR-0005 | inline | `docs/known-divergences.md`, `docs/adr/0005-byte-faithful-input.md` | T1 | [x] |
