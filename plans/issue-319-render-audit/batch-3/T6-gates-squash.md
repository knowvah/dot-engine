# T6: gates, squash, reports

## Context

T1-T5 are committed. This task proves the mission against the gates, squashes
it to one commit and reports.

## Task

Run gates 1-6 below in order, squash, write the reports.

## Write-set

`plans/decision-journal.md`, `plans/issue-319-render-audit/decision-journal.md`,
`plans/issue-319-render-audit/harness/results/`, the README's batch table,
`.agent-notes/issue-319.md`. No `src/` change (a gate failure that needs one
is stop 4).

## Read-set

The README's gates table, [../harness/survey.md](../harness/survey.md),
the queue rules' gate 5 exceptions.

## Acceptance (Given/When/Then)

- Given the head, when gates 1-4 run, then each exits 0 (5/5 for gate 3).
- Given the smoke list, when gate 5 runs, then every changed output equals
  native or is listed under an exception.
- Given gate 6's tables, when compared with survey.md, then every row matches
  its expected head value.
- Given the squash, when `git diff issue-319/pre-squash HEAD` runs, then it is
  empty and `git log 56e61696..` shows one commit.

Observability: N/A. Rollback: reversible (`git reset --soft` kept the tag).

## Gates 1-4

As in the README table; record each result (exit code, counts) in
[../decision-journal.md](../decision-journal.md).

## Gate 5

Smoke bytediff, base vs head. `uptime` first (above 12, wait).

```
npm run build:js && cp dist/index.js $TMPDIR/p319-head.mjs
npx tsx test/tools/bytediff.ts $TMPDIR/p319-base.mjs $TMPDIR/p319-head.mjs \
  ~/git/knowvah/dot-engine/.claude/queue-smoke-ids.txt \
  plans/issue-319-render-audit/harness/results/smoke.json
```

Every changed output must equal native, or fall under the queue rules'
accepted-row or toward-native exception (list those rows in the report).
`.agent-notes/issue-177.md`: bytediff's saved files carry a stderr trailer.

## Gate 6

Targeted survey, chosen by code path: (a) every probe in `harness/probes/`
(children and checklist comments), 7 formats; (b) the two-render rows
(`harness/twice/`); (c) the corpus inputs that set an anchor attribute
(`harness/reach-anchor.txt`: `URL`, `href`, `tooltip`, `target` and the
label/head/tail/edge variants, html `HREF` included) in 5 formats, and the
inputs that rotate (`harness/reach-rotate.txt`) in 3, from planning's scan of
the whole corpus universe (`tests/` plus sibling dirs, as `enumerate.ts`).

```
H=plans/issue-319-render-audit/harness; T=~/git/graphviz-16.1.2/tests
B=$TMPDIR/p319-base.mjs; D=$TMPDIR/p319-head.mjs
FMTS=svg,cmapx,imap,dot,xdot,json,plain node $H/compare.mjs $B $D $H/probes/*.gv \
  > $H/results/probes-head.tsv
FMTS=svg,cmapx,imap,json,plain ENGINE=dot node $H/compare.mjs $B $D \
  $(sed "s|^|$T/|" $H/reach-anchor.txt) > $H/results/reach-anchor-head.tsv
FMTS=svg,cmapx,imap ENGINE=dot node $H/compare.mjs $B $D \
  $(sed "s|^|$T/|" $H/reach-rotate.txt) > $H/results/reach-rotate-head.tsv
```

For the two-render rows run the loop in [../harness/survey.md](../harness/survey.md#two-render-rows)
into `$H/results/twice-head.tsv`. Compare every table with survey.md's
expected head column. A mismatch is stop 2. Add the engines named in each
task's acceptance (neato, fdp, circo, twopi, osage) for the T1/T3 probes by
copying them to `<engine>-<name>.gv` under `$TMPDIR`.

## Squash

`git tag issue-319/pre-squash`; `git reset --soft <base>`; one commit with
the README's message (drop unresolved children from `Refs:`). Then confirm
`git diff issue-319/pre-squash HEAD` is empty.

## Reports

- `plans/decision-journal.md`: one row (children with mechanism and result,
  gates, accepted-row and toward-native changes, verdict counts).
- `.agent-notes/issue-319.md`: novel observations only (AD-4 B as a
  candidate refactor).
- `gh issue comment 319`: children resolved and not, verdict counts, the
  remaining groups. Mark the README's batch table.
