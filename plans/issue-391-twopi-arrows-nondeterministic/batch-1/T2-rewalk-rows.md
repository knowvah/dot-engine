<!-- SPDX-License-Identifier: EPL-2.0 -->

# T2: re-walk the five rows

## Context

The committed rows (`parity-twopi.jsonl` lines 698, 699, 704, 808 and 809) read
`diverged` and predate #336. With T1's pins, a walk writes them as
`oracle-nondeterministic`. [AD-4](../decisions.md#ad-4-how-the-rows-change)
says how; [AD-5](../decisions.md#ad-5-the-accepted-entries-stay) keeps the
engine registry unchanged.

## Task

1. Run the oracle preflight (`oraclePreflight`, `test/corpus/oracle-env.ts:148`)
   for twopi; the walk also runs it.
2. Write `parity-twopi.jsonl` without the five ids to
   `$TMPDIR/issue-391/parity-twopi.jsonl`. Copy the committed `parity-twopi.json`
   to `$TMPDIR/issue-391/` (the walk overwrites it).
3. `XDG_CACHE_HOME=$TMPDIR/issue-391/cache npx tsx test/corpus/engine-walk.ts twopi
   $TMPDIR/issue-391/parity-twopi.jsonl`. Check that only the five ids were walked
   and that each reads `oracle-nondeterministic` with the pinned `nDraws`. A row
   that reads `pass` is fine (journal it). A row that reads anything else is a halt.
4. Restore `test/corpus/parity-twopi.json` from the `$TMPDIR` copy. Then, with a
   small script, replace the five rows in place in both committed files with the
   rows the walk wrote, recount `counts` in the `.json`, and keep every other row
   and header field byte for byte. Check: `git diff --stat` shows 5 lines in the
   `.jsonl`, and in the `.json` only the five rows and `counts`.
5. `npx tsx test/corpus/parity-report.ts`. Keep the hunks in `PARITY-twopi.md`
   and `PARITY.md` that the five rows cause: the count moves from accepted 7 to 2,
   oracle-nondeterministic from 4 to 9, and the roster lines. Revert every other
   file or hunk the generator changed, and journal what it touched.
6. Fitness test, `test/corpus/oracle-pins.test.ts`: for every pin, the committed
   walk row (xdot → `parity-<engine>.jsonl`, json → `json-parity-<engine>.jsonl`;
   any other format throws) exists and reads `oracle-nondeterministic` or `pass`,
   and a pinned `oracle-nondeterministic` row's `nDraws` equals the pin's.

## Write-set

`test/corpus/parity-twopi.jsonl`, `test/corpus/parity-twopi.json`,
`test/corpus/PARITY-twopi.md`, `test/corpus/PARITY.md`,
`test/corpus/oracle-pins.test.ts` (create).

## Read-set

`test/corpus/engine-walk.ts:409-440,551-590`, `test/corpus/registry-staleness.ts:76-96`,
`test/corpus/registry-staleness.test.ts` (fixture style),
`test/corpus/parity-report.ts:1-20`, T1's interface.

## Interface contract (consumed by T3)

The five rows' new `nDiffs` and `firstDiff`, and the new dashboard counts, all
journalled. T3 quotes them.

## Acceptance criteria

- Given T1's pins, when the walk resumes over the five ids, then each row reads
  `oracle-nondeterministic` with `nDraws` equal to its pin (or `pass`).
- Given the splice, when `git diff` runs, then `parity-twopi.jsonl` changes in
  exactly five lines and `parity-twopi.json` only in those rows and `counts`.
- Given the committed files, when `npx vitest run test/corpus` runs, then
  `oracle-pins.test.ts` and `registry-staleness.test.ts` pass.
- Given a pin whose row is changed to `diverged` (a test fixture), when the
  fitness check runs, then it fails and names the engine, format and id.

## Quality bar

Typecheck clean; `npx vitest run test/corpus test/docs` green. No `src/` change.

## Observability

N/A: no new observable operations.

## Rollback

Reversible (`git revert`).

## Commit

`test(T2): re-walk the twopi arrows rows as oracle-nondeterministic`
