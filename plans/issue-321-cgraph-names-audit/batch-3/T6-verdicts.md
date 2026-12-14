# T6: inventory verdicts

## Context

The file-audit rules want a decision for every gap or diagnostic row of the
three files, and every branch of the functions the mission touched.

## Task

1. Read `grammar.y`, `id.c` and `imap.c` top to bottom against the port.
2. Fill the 31 rows of [../harness/verdicts.md](../harness/verdicts.md). For
   `already ported`, add the `@see` to the port symbol (comment only).
3. Fill the 16 tagged functions. Port a missing branch here if it belongs to a
   function this mission touched, with a test; otherwise give the reason or an
   issue.
4. Correct `@see` line numbers that T1 to T5 left pointing at older versions in
   the files they wrote.

`opensubg`'s message: not needed, with survey.md's Nesting evidence (AD-8).
The empty-input rule of `graph`: kept as the port's contract (AD-7).

## Write-set

`harness/verdicts.md`; `@see` and comment edits in any `src/` file; a missing
branch in the files T1 to T5 wrote.

## Read-set

The three C files; `src/parser/`; `src/model/{id-map,cgraph-ops,graph}.ts`.

## Acceptance (Given/When/Then)

- Given the 47 rows, when T6 ends, then none has an empty verdict.
- Given each `ported` or `already ported` row, when its symbol is searched for
  in `src/`, then it exists and carries the `@see`.
- Given the bundle before and after T6, when only comments changed, then the
  two are equal apart from comments and source-map lines.

Observability: N/A, no new observable operations. Rollback: reversible.
Commit: `docs(T6): record a verdict for every id.c, imap.c and grammar.y function`
(shorten the subject to 72 characters).
