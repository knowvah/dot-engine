# T6: gates, squash, reports

## Gates 1–4

Run in order and journal each result (command, exit, counts):
`npm run typecheck`; `npm test`; `bash test/golden/gates.sh`;
`npx vitest run test/corpus test/docs`.

## Gate 5

`src/` changed. Check `uptime` (above 12, wait). Then:

```
# base bundle from an exported tree (no checkout of the base in the worktree)
B=$TMPDIR/rs323-basetree; rm -rf $B; mkdir -p $B
git archive <base> src package.json | tar -x -C $B
cp src/parser/dot.js $B/src/parser/   # generated, git-ignored; grammar unchanged
ln -s "$PWD/node_modules" $B/node_modules
npx esbuild $B/src/index.ts --bundle --format=esm --outfile=$TMPDIR/rs323-base.mjs
# head bundle from the committed tree
npm run build:js && cp dist/index.js $TMPDIR/rs323-head.mjs
npx tsx test/tools/bytediff.ts $TMPDIR/rs323-base.mjs $TMPDIR/rs323-head.mjs \
  ~/git/knowvah/dot-engine/.claude/queue-smoke-ids.txt \
  plans/issue-323-routespl-audit/harness/results/bytediff-smoke.json
```

(Checked at planning: this recipe builds and renders. Never check the base out
into the worktree's `src/`.) bd-job captures stderr, so a new routespl line
shows
here. Expected: no changed output, unless a smoke id reaches a new diagnostic;
then each new stderr line must equal native's (queue rules, toward-native).
Any `cannot find NORMAL edge`, `edge is a loop` or `Proutespline failed` line
is stop 3.

## Gate 6

Targeted survey, chosen by code path: the inputs whose native stderr names a
routespl.c site (the 16.1.2 classification's failure table:
`plans/graphviz-16-1-2-rebaseline/classification/dot.md:69-80`, 14 ids in
`harness/reach-paths.txt`) plus the probes. Run:

```
H=plans/issue-323-routespl-audit/harness; T=~/git/graphviz-16.1.2/tests
FORMATS=dot node $H/compare.mjs $TMPDIR/rs323-base.mjs $TMPDIR/rs323-head.mjs \
  $(sed "s|^|$T/|" $H/reach-paths.txt) > $H/results/reach-head.tsv
FORMATS=dot,xdot node $H/compare.mjs $TMPDIR/rs323-base.mjs $TMPDIR/rs323-head.mjs \
  $H/probes/*.gv > $H/results/probes-head.tsv
```

Compare with [../harness/survey.md](../harness/survey.md)'s expected head
column. A mismatch is stop 2.

## Squash

`git tag issue-323/pre-squash`; `git reset --soft <base>`; one commit with the
README's message. Footer `Refs: #323, #227, #229, #276, #278` (+ `#277` only if
T4 fixed it). Then confirm `git diff issue-323/pre-squash HEAD` is empty.

## Reports

1. Project journal row (`plans/decision-journal.md`): per child, mechanism and
   result; gates; accepted-row changes; toward-native changes (diff-line counts
   on base and head).
2. `.agent-notes/issue-323.md` (novel only).
3. Comment on #323: per-function verdict table (from T5), children resolved,
   children not resolved with the reason (expected: #277, unless T4 fixed it).
   Comment on each resolved child naming the squashed commit.
4. README: tick the batches; add a dated Summary section (tasks, result,
   gates, follow-ups).

## Acceptance

- Gates 1–4 pass; gate 5 passes under the queue rules; gate 6 equals
  survey.md's expected column.
- One commit on top of the base; `issue-323/pre-squash` holds the per-task
  history.

## Observability / rollback

N/A — gates and reports. Reversible until the maintainer merges.
