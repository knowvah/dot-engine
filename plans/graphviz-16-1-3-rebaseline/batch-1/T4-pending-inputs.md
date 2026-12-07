# T4 — set the 7 new 16.1.3 inputs aside (part of the T3 commit, typescript-pro)

## Context
After T3 the corpus root is `~/git/graphviz-16.1.3/tests`, which adds `2750.dot`, `2753.dot`, `2754.dot`,
`2879.dot`, `2880.dot`, `xdot_span.dot`, `xdot_slash_span.dot` over 16.1.2 and changes no other input. AD-1:
they enter the manifest quarantined until #357 admits them. `enumerate.ts` already has the `'pending-input'`
reason (`:48`) and `MANUAL_QUARANTINE` (`:199`); #298 emptied the 16.1.2 entries.

## Task (tests first)
1. `corpus-manifest.test.ts`: a case asserting each of the 7 ids is `{ status: 'quarantined', reason:
   'pending-input' }`; keep every existing case. Run it red.
2. `enumerate.ts`: add the 7 paths to `MANUAL_QUARANTINE` with a comment naming #357; update the
   `'pending-input'` doc comment's example ("16.1.3's seven are #357").
3. Regenerate `corpus-manifest.json` with the enumerator's own write path. Diff: exactly 7 added entries.

## Write-set
`test/corpus/enumerate.ts`, `test/corpus/corpus-manifest.json`, `test/corpus/corpus-manifest.test.ts`.

## Acceptance criteria
- Given a fresh enumeration of 16.1.3's `tests/`, then it equals the committed manifest (existing test).
- Given the manifest diff, then it adds exactly the 7 ids, each quarantined `pending-input`, and changes no
  other entry.
- Given any walker's id selection (`status === 'applicable'`), then none of the 7 is selected.

## Observability / rollback
N/A. Reversible; #357 removes the 7 `MANUAL_QUARANTINE` lines.
