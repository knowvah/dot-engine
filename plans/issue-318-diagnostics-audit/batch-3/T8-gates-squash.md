# T8: gates, squash, reports

## Gates 1–4

Run in order and journal each result (command, exit, counts):
`npm run typecheck`; `npm test`; `bash test/golden/gates.sh`;
`npx vitest run test/corpus test/docs`.

## Gate 5

`src/` changed. Check `uptime` (above 12, wait). Then:

```
B=$TMPDIR/p318-basetree; rm -rf $B; mkdir -p $B
git archive <base> src package.json | tar -x -C $B
cp src/parser/dot.js $B/src/parser/   # generated, git-ignored; grammar unchanged
ln -s "$PWD/node_modules" $B/node_modules
npx esbuild $B/src/index.ts --bundle --format=esm --outfile=$TMPDIR/p318-base.mjs
npm run build:js && cp dist/index.js $TMPDIR/p318-head.mjs
npx tsx test/tools/bytediff.ts $TMPDIR/p318-base.mjs $TMPDIR/p318-head.mjs \
  ~/git/knowvah/dot-engine/.claude/queue-smoke-ids.txt \
  plans/issue-318-diagnostics-audit/harness/results/bytediff-smoke.json
```

Never check the base out into the worktree's `src/`. bytediff captures
stderr, so new diagnostic lines show here. Expected: stdout identical on every
job; a changed stderr passes only when every changed line equals native's
(queue rules, toward-native). List each such row with base and head diff-line
counts against native.

## Gate 6

Targeted survey, chosen by code path: (a) every probe in `harness/probes/`
(the in-scope sites and children); (b) the corpus ids whose native stderr
names an in-scope site, from planning's native reach scan over all 994
applicable ids on dot, fdp, neato, osage and sfdp
(`harness/reach-<engine>.txt`).

```
H=plans/issue-318-diagnostics-audit/harness; T=~/git/graphviz-16.1.2/tests
node $H/compare.mjs $TMPDIR/p318-base.mjs $TMPDIR/p318-head.mjs \
  $H/probes/*.gv > $H/results/probes-head.tsv
for e in dot fdp neato osage sfdp; do
  [ -s $H/reach-$e.txt ] || continue
  SCOPE=$H/scope-regex.txt ENGINE=$e node $H/compare.mjs $TMPDIR/p318-base.mjs $TMPDIR/p318-head.mjs \
    $(sed "s|^|$T/|" $H/reach-$e.txt) > $H/results/reach-$e-head.tsv
done
```

(`ENGINE` applies to corpus paths only; a probe's engine is its file-name
prefix. `SCOPE` adds a column comparing only the stderr lines of this
mission's sites, `harness/scope-regex.txt`: corpus rows also print deferred
diagnostics, so their whole-stderr column can stay `err≠`.) Compare with [../harness/survey.md](../harness/survey.md)'s expected
head columns. A mismatch is stop 2.

## Squash

`git tag issue-318/pre-squash`; `git reset --soft <base>`; one commit with the
README's message (drop unresolved children from `Refs:`). Then confirm
`git diff issue-318/pre-squash HEAD` is empty.

## Reports

1. Project journal row (`plans/decision-journal.md`): per child, mechanism
   and result; gates; accepted-row and toward-native changes.
2. `.agent-notes/issue-318.md` (novel only).
3. Comment on #318: `harness/verdicts.md`'s table, children resolved and not
   (with reasons), remaining groups with site counts and corpus reach, and a
   note that #318 needs a further mission for them. Comment on each resolved
   child naming the squashed commit. Tick the resolved checklist lines'
   wording in the comment (the issue body is the maintainer's).
4. README: tick the batches; add a dated Summary section.

## Acceptance

- Gates 1–4 pass; gate 5 passes under the queue rules; gate 6 equals
  survey.md's expected columns.
- One commit on top of the base; `issue-318/pre-squash` holds the per-task
  history.

## Observability / rollback

N/A — gates and reports. Reversible until the maintainer merges.
