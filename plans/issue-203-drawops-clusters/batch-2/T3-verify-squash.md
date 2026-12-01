# T3: verify, journal, squash

## Task

1. Run gates 1-4 from the [README](../README.md#quality-gates-in-order-record-each-in-the-journal)
   and journal each one.
2. [Gate 5](#gate-5), then [gate 6](#gate-6). Journal both.
3. Tick the status boxes in the README and the batch overviews. Add a
   `## Summary (<date>)` section to the README (tasks, mechanism, gates,
   decisions to review, follow-ups), as the #202 brief did.
4. Add the project-journal row to `plans/decision-journal.md` and write
   `.agent-notes/issue-203.md` (novel items only: re-parsed xdot subgraphs
   inherit the root's draw attrs; `seededAttrs` is the provenance; the
   `expected-ops.mts` technique of reading draw attrs statement by statement
   from native text).
5. Comment on #203 with the result (mechanism, the 24/24 and 32/32 counts, and
   the squashed sha).
6. Squash per the README's "Finish" step. Stage by path. Never stage
   `.claude/settings.autonomous.json` (see decisions.md, Baseline).

## Gate 5

`src/` changes, so build both bundles. Head:
`npx esbuild src/index.ts --bundle --format=esm --outfile=$TMPDIR/c203-head.mjs`.
Base: `git archive <base> | tar -x -C $TMPDIR/c203-base-src`, copy
`src/parser/dot.js` from the working tree (generated, untracked; grammar
unchanged), and run the same esbuild there to `$TMPDIR/c203-base.mjs`. Then run
`npx tsx test/tools/bytediff.ts $TMPDIR/c203-base.mjs $TMPDIR/c203-head.mjs ~/git/knowvah/dot-engine/.claude/queue-smoke-ids.txt $TMPDIR/c203-bytediff.json`.
Expected: every job identical. `getDrawOps` is not on any render-format path.
Any diff is stop 3.

## Gate 6

Checks and expected values: [../harness/survey.md](../harness/survey.md).
How the ids were chosen: the change reaches only `getDrawOps` on graphs with
subgraphs. The reach set is the 8 smallest json-conformant ids per engine
(dot, fdp, osage, neato) that hold a `subgraph cluster…`, are not in the smoke
list, and have source ≤ 20 kB (`test/corpus/json-parity*.jsonl`). Those
engines draw clusters. circo and twopi do not, and are covered by the probes.
json conformance means the port's draw attrs already equal native's, so any
DIFF is the walk, not the layout.

## Write-set

`plans/issue-203-drawops-clusters/decision-journal.md`, this brief's
`README.md` and batch overviews (status boxes and Summary),
`plans/decision-journal.md`, `.agent-notes/issue-203.md`,
`plans/issue-203-drawops-clusters/harness/results-head.txt` and
`survey-head.txt` (new).

## Acceptance criteria

- Given gates 1-4, then each exits 0 and the journal records it.
- Given gate 5, then the bytediff reports every job identical.
- Given gate 6, then each row matches [survey.md](../harness/survey.md).
- Given `git log --oneline <base>..HEAD`, then it is exactly one commit with
  the README's subject and `Refs: #203`, and the tag `issue-203/pre-squash`
  is on the pre-squash tip.

## Observability requirements

N/A: no new observable operations.

## Rollback notes

Reversible: revert the squashed commit. The tag keeps per-task history.
