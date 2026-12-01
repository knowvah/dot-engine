# Batch 1: port parseInt and parseString's skip

One task. It writes `src/xdot/parse.ts` and its tests, as one commit.

| ID | Description | Agent | Writes | Depends On | Done |
|---|---|---|---|---|---|
| T1 | `parseInt_` as `(int)strtol`; `parseString` skips to the `-` | direct | `src/xdot/parse.ts`, `src/xdot/parse-int-string.test.ts` (new), `src/xdot/parse.branch.test.ts` (only if a test pinned the old behaviour) | — | [x] |

Interface T1 → T2: no new export. `parseString(s, pos)` and the internal
`parseInt_` keep their signatures (`PR<string>`, `PR<number>`). Only the
values change, as AD-1 and AD-2 describe.
