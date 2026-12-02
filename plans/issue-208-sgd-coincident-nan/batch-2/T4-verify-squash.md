# T4: verify, journal, squash

## Task

1. Gates 1-4 from the [README](../README.md#quality-gates-in-order-record-each-in-the-journal).
   Journal each one.
2. [Gate 5](#gate-5), then [gate 6](#gate-6). Journal both.
3. Tick the status boxes in the README and the batch overviews. Add a
   `## Summary (<date>)` section to the README: tasks, mechanism (the
   diagnosis artifact: mechanism, origin, chain, ruled out), gates,
   `compare.mjs` base → head, accepted-row changes, toward-native changes,
   decisions to review, follow-ups.
4. Add the project-journal row to `plans/decision-journal.md`. Write
   `.agent-notes/issue-208.md` (novel items only).
5. Comment on #208: mechanism, `compare.mjs` 6/18 → 18/18, A6b closed (or what
   remains), gates, squashed sha.
6. Squash per the README's "Finish" step. Stage by path.

## Gate 5

`src/` changes, so build both bundles. Head: `npm run build:js`, then copy
`dist/index.js` to `$TMPDIR/i208-head.mjs`. Base: `git archive <base> | tar -x
-C $TMPDIR/i208-base-src`. Copy `src/parser/dot.js` from the working tree
(generated, untracked; grammar unchanged), then run `npx esbuild src/index.ts
--bundle --format=esm --outfile=$TMPDIR/i208-base.mjs` there. Then:
`npx tsx test/tools/bytediff.ts $TMPDIR/i208-base.mjs $TMPDIR/i208-head.mjs ~/git/knowvah/dot-engine/.claude/queue-smoke-ids.txt $TMPDIR/i208-bytediff.json`.

Expected: every job identical. The change only affects non-finite coordinates
and plain `-0`, and the planning prototype gave 160/160 identical on four of
these ids. A changed job is stop 2 unless it passes one of the queue rules'
exceptions. If so, list it under "accepted-row changes" or "toward-native
changes".

## Gate 6

How the ids were chosen: (1) the 18 `compare.mjs` jobs (the repro, the probe,
and `2556`, the only corpus id known to give a NaN layout); (2)
[../harness/reach-ids.txt](../harness/reach-ids.txt): `2613` (the only corpus
input with `mode=sgd`), `2556`, osage `1221` / `1332` / `2721` (native
cluster bb `inf`/`nan`, so they reach the non-finite writer paths), and
`graphs-NaN` / `share-NaN` (named NaN, finite: a control).

1. `compare.mjs` on the head: 18 SAME.
2. bytediff base → head on `reach-ids.txt` (same command as gate 5 with that
   ids file). For every changed job, render native with the carried oracle and
   run `node ../harness/toward.mjs <base> <head> <native>`. Expected: only
   `2556` jobs change, and each is `ok` (it should equal native). Anything else
   needs a stated mechanism before you decide (stop 2).
3. Write the table to `harness/survey-head.txt` and journal it.

## Write-set

This mission's `decision-journal.md`, `README.md` and batch overviews (status
boxes and Summary), `plans/decision-journal.md`, `.agent-notes/issue-208.md`,
`harness/survey-head.txt` (new).

## Acceptance criteria

- Given gates 1-4, then each exits 0 and the journal records it.
- Given gate 5, then every job is identical, or each changed job is listed
  under a queue-rule exception with its evidence.
- Given gate 6, then `compare.mjs` prints 18 SAME, and every changed reach job
  is `ok` under `toward.mjs`.
- Given `git log --oneline <base>..HEAD`, then it is exactly one commit with
  the README's subject and `Refs: #208`, and the tag `issue-208/pre-squash` is
  on the pre-squash tip.

## Observability requirements

N/A: no new observable operations.

## Rollback notes

Reversible: see [../decisions.md](../decisions.md#rollback). The tag keeps the
per-task history.
