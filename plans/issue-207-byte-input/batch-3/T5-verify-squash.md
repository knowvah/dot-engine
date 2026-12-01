# T5: verify, retire accepted entries, journal, squash

## Task

1. Gates 1-4 from the [README](../README.md#quality-gates-in-order-record-each-in-the-journal);
   journal each.
2. [Gate 5](#gate-5), then [gate 6](#gate-6). Journal both.
3. **Accepted entries.** For each reach row that now equals native on a
   format, delete its entry in `test/corpus/accepted-divergences*.json` and
   rewrite or delete the matching text in `docs/known-divergences.md` (the
   `1367` entry, its "constraint below the code" reason; the `graphs-b56`
   plain sentence; the `share-Latin1`/`windows-Latin1` json rationale). An
   entry whose row still differs keeps its entry with the reason re-checked
   against the new model. Keep the SIDES and numeric-reference paragraphs
   (out of scope). Then gate 4 again.
4. Follow-ups, as the queue rules say: one for AD-5's entity values
   (`C: lib/common/utils.c:htmlEntityUTF8`); one for each reach row byte
   that is not this byte model (name the C function). Comment on #330 naming
   ADR-0005 (AD-8).
5. Tick the status boxes; add `## Summary (<date>)` to the README (tasks,
   mechanism, gates, reach-row table base/head/native, accepted entries
   retired, decisions to review, follow-ups).
6. Add the project row to `plans/decision-journal.md`; write
   `.agent-notes/issue-207.md` (novel items only).
7. Comment on #207: mechanism, the `1472` result, gates, retired entries,
   ADR-0005 path, squashed sha.
8. Squash per the README's "Finish" step. Stage by path.

## Gate 5

Head: `npx esbuild src/index.ts --bundle --format=esm --outfile=$TMPDIR/i207-head.mjs`.
Base: `git archive <base> | tar -x -C $TMPDIR/i207-base-src`, copy
`src/parser/dot.js` from the working tree (generated; the grammar does not
change), esbuild there to `$TMPDIR/i207-base.mjs`. Run
`npx tsx test/tools/bytediff.ts $TMPDIR/i207-base.mjs $TMPDIR/i207-head.mjs ~/git/knowvah/dot-engine/.claude/queue-smoke-ids.txt $TMPDIR/i207-bytediff.json`
with T4's `bd-job.ts`. Expected: every job identical except `graphs-b56`
(the one reach id in the smoke list). Each changed `graphs-b56` job must
equal native, or pass under the queue rules' accepted-row or toward-native
exceptions; list it under that heading in the report.

## Gate 6

Ids: [../harness/reach-ids.txt](../harness/reach-ids.txt), chosen because
only inputs that are not valid UTF-8 can change (AD-7). For each id, each
engine the manifest gives it, and `svg`, `dot`, `xdot`, `plain`, `json`,
`cmapx`: render base (T4 workers at the base commit, i.e. string input) and
head, and the carried oracle. Record per row: diff-line count against native
on base and head, and the stderr lines. Pass: no row loses a line that
equalled native (stop 6), and `1472` `-Tdot`/`-Txdot` meet the done-when.
Write the table to `harness/survey-head.md`. Plus three valid-UTF-8 ids
with non-ASCII labels (pick by `grep -l` for bytes ≥ 0x80 in valid files):
byte-identical base and head (stop 5).

## Write-set

`test/corpus/accepted-divergences*.json`, `docs/known-divergences.md`, this
mission's README, overviews, `decision-journal.md`,
`harness/survey-head.md` (new), `plans/decision-journal.md`,
`.agent-notes/issue-207.md`.

## Acceptance criteria

- Given gates 1-6, then each passes as stated and the journal records it.
- Given `harness/survey-head.md`, then no reach row moves away from native.
- Given an accepted entry whose row now equals native, then it is gone.
- Given `git log --oneline <base>..HEAD`, then exactly one commit with the
  README's subject and `Refs: #207`, and the tag `issue-207/pre-squash` on
  the pre-squash tip.
