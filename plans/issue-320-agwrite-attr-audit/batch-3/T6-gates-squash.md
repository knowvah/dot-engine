# T6: gates, squash, reports

## Context

T1 to T5 are committed. This task proves the mission, squashes it and reports.

## Write-set

`plans/decision-journal.md`, this plan's `decision-journal.md`,
`harness/results/`, the README's batch table, `.agent-notes/issue-320.md`.
No `src/` change; a gate that needs one is stop 4.

## Acceptance (Given/When/Then)

- Given the head, when gates 1 to 4 run, then each exits 0 (5/5 for gate 3).
- Given the smoke list, when gate 5 runs, then every changed output equals
  native or is listed under one of the queue rules' exceptions.
- Given gate 6, when compared with survey.md, then every probe meets its
  expected value and no reach row moves away from native.
- Given the squash, then `git diff issue-320/pre-squash HEAD` is empty and
  `git log <base>..` shows one commit.

Observability: N/A. Rollback: reversible (the tag keeps the task commits).

## Gates 1-4

As in the README table. Record exit codes and counts in the journal. Gate 3's
comparators parse the port's own dot text, so a better writer can also remove
known-failing entries: list each one.

## Gate 5

`uptime` first (above 12, wait).

```
H=plans/issue-320-agwrite-attr-audit/harness
npm run build:js && cp dist/index.js $TMPDIR/p320-head.mjs
BD_FORMATS=svg,xdot,json,plain,cmapx,dot \
  npx tsx test/tools/bytediff.ts $TMPDIR/p320-base.mjs $TMPDIR/p320-head.mjs \
  ~/git/knowvah/dot-engine/.claude/queue-smoke-ids.txt $H/results/smoke.json
```

## Gate 6

Chosen by code path: every probe; `clustlabel` on the engines #315 names; and
the corpus inputs that can reach a changed branch (`harness/reach.tsv`).

```
T=~/git/graphviz-16.1.3/tests; B=$TMPDIR/p320-base.mjs; D=$TMPDIR/p320-head.mjs
FMTS=dot,xdot,json node $H/compare.mjs $B $D $H/probes/*.gv > $H/results/probes-head.tsv
for e in circo twopi sfdp neato fdp osage patchwork; do
  ENGINE=$e FMTS=dot,xdot,json node $H/compare.mjs $B $D $T/graphs/clustlabel.gv
done > $H/results/clustlabel-head.tsv
grep -v '^unparsed\|^too-large' $H/reach.tsv | cut -f2 | grep -vx '2621.dot' | \
  sed "s|^|$T/|" | tr '\n' '\0' | \
  xargs -0 env ENGINE=dot FMTS=dot,xdot,json node $H/compare.mjs $B $D > $H/results/reach-head.tsv
```

The smoke list is untracked and the corpus is the pristine checkout's, so both
paths exist on the maintainer's machine only; `smoke.json` holds the list's
sha256.

`compare.mjs` gives native 120 s per render and reports a timeout as a signal;
list those rows as not compared. The reach run is long: start it in the
background and poll. Then:

- Run `reach.mjs` again with the head bundle. A path that is new in the list
  is compared too.
- Read each row whose count grew, statement by statement
  (`.agent-notes/issue-149.md`), before calling it a regression.
- Render the probes to svg on base and head: no byte may differ.
- Time `-Tdot` on `2108` on both bundles (decisions.md, Scalability).

## Squash

`git tag issue-320/pre-squash`; `git reset --soft <base>`; one commit with the
README's message.

## Reports

- `plans/decision-journal.md`: one row: mechanism and result per child, the
  extra findings, gates, accepted-row and toward-native changes.
- `.agent-notes/issue-320.md`: novel observations only.
- `gh issue comment 320`: children resolved, #264 not and why, verdict counts.
- `gh issue comment 322`: checklist line: `shapes.c`, `port <p> unrecognized`
  shows the html marker byte (probe x26).
- `xdotversion` (probe y12): no audit covers `gvrender_core_dot.c`. Search
  open issues for it first, then file a `follow-up` whose body starts
  `C: plugin/core/gvrender_core_dot.c:xdot_begin_graph`.
- `gh issue comment 379`: the writer's `key` fallback (AD-5) goes with it.
