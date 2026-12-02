# T2: verify, evidence, journal, squash

## Task

1. Run gates 1-4 from the [README](../README.md#quality-gates-in-order-record-each-in-the-journal)
   and journal each one.
2. [Gate 5](#gate-5), then [gate 6](#gate-6). Journal both.
3. **Heap evidence.** Run `retained.mts` on the head for c100 and c400 (c800
   too if `uptime` is under 12) into `harness/results-head.txt`, in the format
   of `results-base.txt`. Then measure position's own net growth on c400: add a
   temporary, uncommitted marker that prints `heapUsed` after a forced GC just
   before `createAuxEdges` and just after `removeAuxEdges` in `dotPosition`
   (`src/layout/dot/position.ts`), run it once under `node --expose-gc`, and
   remove the marker (`git diff --stat src` must be empty afterwards). The issue
   measured 79.4 → 99.5 MB on the base, native 20.9 → 21.1 MB. Journal both
   numbers. If the head still grows by more than 2 MB across position, take a
   heap snapshot pair (technique: `.agent-notes/issue-145.md`, "reading a heap
   snapshot", script `plans/issue-145-2475-heap/harness/heap-summary.mjs`),
   name the retainer, and file it as the queue rules say (README "Out of
   scope"). Do not fix it here.
4. Tick the status boxes in the README and the batch overviews. Add a
   `## Summary (<date>)` section to the README (tasks, mechanism, gates,
   numbers, decisions to review, follow-ups).
5. Add the project-journal row to `plans/decision-journal.md` and write
   `.agent-notes/issue-204.md` (novel items only).
6. Comment on #204 with the result: mechanism, the base and head
   `retained.mts` lines for c400, gates, and the squashed sha.
7. Squash per the README's "Finish" step. Stage by path.

## Gate 5

`src/` changes, so build both bundles. Head:
`npx esbuild src/index.ts --bundle --format=esm --outfile=$TMPDIR/i204-head.mjs`.
Base: `git archive <base> | tar -x -C $TMPDIR/i204-base-src`, copy
`src/parser/dot.js` from the working tree (generated, untracked; grammar
unchanged), and run the same esbuild there to `$TMPDIR/i204-base.mjs`. Then run
`npx tsx test/tools/bytediff.ts $TMPDIR/i204-base.mjs $TMPDIR/i204-head.mjs ~/git/knowvah/dot-engine/.claude/queue-smoke-ids.txt $TMPDIR/i204-bytediff.json`.
Expected: every job identical. Any diff is stop 2.

## Gate 6

Checks and expected values: [../harness/survey.md](../harness/survey.md).

## Write-set

This mission's `decision-journal.md`, `README.md` and batch overviews (status
boxes and Summary), `plans/decision-journal.md`, `.agent-notes/issue-204.md`,
`harness/results-head.txt` and `harness/survey-head.txt` (new).

## Acceptance criteria

- Given gates 1-4, then each exits 0 and the journal records it.
- Given gate 5, then the bytediff reports every job identical.
- Given gate 6, then each row matches [survey.md](../harness/survey.md).
- Given `results-head.txt`, then c100 and c400 show `nodesWithPar=0`,
  `linkedSlackNodes=0`, and a lower `retainedByLayout` than `results-base.txt`.
- Given `git log --oneline <base>..HEAD`, then it is exactly one commit with
  the README's subject and `Refs: #204`, and the tag `issue-204/pre-squash`
  is on the pre-squash tip.

## Observability requirements

N/A: no new observable operations.

## Rollback notes

Reversible: see [decisions.md](../decisions.md#rollback) for the files to
restore. The tag keeps the per-task history.
