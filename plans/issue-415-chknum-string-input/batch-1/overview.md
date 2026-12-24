<!-- SPDX-License-Identifier: EPL-2.0 -->

# Batch 1: the lead byte, its docs, the finish

Three tasks, in order, inline. Every commit is green.

| ID | Description | Agent | Writes | Depends On | Done |
|---|---|---|---|---|---|
| T1 | One yytext path for every input, with tests | inline | `src/parser/{number-scan,lex-diagnostics,index}.ts`, `src/parser/{number-token,bom}.test.ts` | — | [x] |
| T2 | Record the ruling in the ADR and the user docs | inline | `docs/adr/0005-byte-faithful-input.md`, `README.md`, `docs-site/guide/api.md` | T1 | [x] |
| T3 | Gates, survey, journals, squash | inline | see [T3](T3-finish.md#write-set) | T2 | [x] |
