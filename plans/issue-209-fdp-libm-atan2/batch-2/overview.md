<!-- SPDX-License-Identifier: EPL-2.0 -->

# Batch 2: wire it in, measure, document

Sequential, inline: T3's ledger text reports T2's measured rows.

| ID | Description | Agent | Writes | Depends On | Done |
|---|---|---|---|---|---|
| [T2](T2-fdp-port-sites.md) | Swap the two fdp sites; gates 5 and 6; conc_slope ruling issue | inline | `src/layout/fdp/ports.ts`, `src/layout/fdp/tlayout-init.ts`, fdp tests (native-equal re-pins only) | T1 | [x] (halt resolved by ruling) |
| [T3](T3-ledger-and-finish.md) | Ledger bullet in 24 pages, journals, notes, squash | inline | `docs/known-divergences.md`, `docs-site/*/divergences.md`, `plans/decision-journal.md`, `.agent-notes/issue-209.md` | T2 | [x] |
