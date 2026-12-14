# T5: inventory verdicts

## Context

The file-audit rules want a decision for every gap or diagnostic row of
`attr.c` and `write.c`, and every branch of the functions the mission touched.

## Task

1. Read both C files top to bottom against the port.
2. Fill the 29 rows of [../harness/verdicts.md](../harness/verdicts.md). For
   `already ported`, add the `@see` to the port symbol (comment only).
3. Fill the second table: branches of the **tagged** functions that the port
   lacks. Port a missing branch here if it belongs to a function this mission
   touched and stays in its write-set, with a test; otherwise give the reason
   or an issue.
4. Correct comments that state the old rules (`write.c` line numbers of
   16.1.0, "`print` is assigned nowhere", "every xdot node ... is never
   default").

## Write-set

`harness/verdicts.md`; `@see` and comment edits in any `src/` file; a missing
branch in the files T1 to T4 wrote.

## Read-set

Both C files; `src/render/dot/`, `src/render/agstrcanon.ts`,
`src/parser/graph-attr-syms.ts`, `src/model/cgraph-ops.ts`,
`src/common/attr-get.ts`.

## Acceptance (Given/When/Then)

- Given the 29 rows, when T5 ends, then none has an empty verdict.
- Given each `ported` or `already ported` row, when its symbol is searched for
  in `src/`, then it exists and carries the `@see`.
- Given the bundle before and after T5, when only comments changed, then the
  two are equal apart from comments and source-map lines.

Observability: N/A, no new observable operations. Rollback: reversible.
Commit: `docs(T5): record a verdict for every attr.c and write.c function`.
