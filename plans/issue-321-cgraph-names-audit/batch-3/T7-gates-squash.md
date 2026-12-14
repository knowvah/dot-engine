# T7: gates, squash, reports

## Context

T1 to T6 are committed. This task proves the mission, squashes it and reports.

## Write-set

`plans/decision-journal.md`, this plan's `decision-journal.md`,
`harness/results/`, `harness/fuzz.mjs` (new), the README's batch table,
`.agent-notes/issue-321.md`. Planned without a `src/` change. Gates 5 and 6 needed
some (journal 12 to 14, 17): `src/parser/{builder,edge-index}.ts`,
`src/cdt/splay-search.ts`, `src/render/json.ts`, `src/render/dot/{agwrite,types}.ts`.

## Acceptance (Given/When/Then)

- Given the head, when gates 1 to 4 run, then each exits 0 (5/5 for gate 3).
- Given the smoke list, when gate 5 runs, then no output changes, or each
  change is listed under one of the queue rules' exceptions.
- Given gate 6, when compared with survey.md, then every probe meets its
  expected value, and no fuzz row equal to native on the base differs on the
  head.
- Given the squash, then `git diff issue-321/pre-squash HEAD` is empty and
  `git log <base>..` shows one commit.

Observability: N/A. Rollback: reversible (the tag keeps the task commits).

## Gates 1-4

As in the README table. Record exit codes and counts in the journal.

## Gate 5

`uptime` first (above 12, wait).

```
H=plans/issue-321-cgraph-names-audit/harness
npm run build:js && cp dist/index.js $TMPDIR/p321-head.mjs
BD_FORMATS=svg,xdot,json,plain,cmapx,dot \
  npx tsx test/tools/bytediff.ts $TMPDIR/p321-base.mjs $TMPDIR/p321-head.mjs \
  ~/git/knowvah/dot-engine/.claude/queue-smoke-ids.txt $H/results/smoke.json
```

## Gate 6

Chosen by code path: every probe, the neighbouring missions' probes that hold
`%` names or keys, and the reach scan of the corpus (`harness/reach.tsv`).

```
T=~/git/graphviz-16.1.3/tests; B=$TMPDIR/p321-base.mjs; D=$TMPDIR/p321-head.mjs
FMTS=dot,svg,plain,json,cmapx node $H/compare.mjs $B $D $H/probes/*.gv \
  > $H/results/probes-head.tsv
FMTS=dot,json,plain node $H/compare.mjs $B $D \
  plans/issue-194-percent-anon-names/harness/probes/*.gv \
  plans/issue-320-agwrite-attr-audit/harness/probes/*.gv \
  > $H/results/neighbours-head.tsv
node $H/reach.mjs $D $T > $H/results/reach-head.tsv
```

Then:

- A row that grew on the head: read it before calling it a regression.
- An input that is in `reach-head.tsv` and not in `reach.tsv`: compare it.
  `reach.mjs` finds keys through the attribute, so the head lists fewer.
- **Fuzz.** Copy `plans/issue-320-agwrite-attr-audit/harness/fuzz.mjs` and
  change its generator: node lists, ports, keys (plain, `%`, html, empty),
  strict and undirected graphs, `%` names for every kind, nested and re-opened
  subgraphs. At least 1000 graphs, three seeds, formats `dot`, `plain`, `json`,
  against native. Record the seeds and the counts. Run native twice on a row
  that differs: a keyless match among several strict edges is not deterministic
  in C (decisions.md, AD-3).
- Run [api/run.sh](../harness/api/run.sh) again: its output must not change.
- Time `parse` on `2108` and `1718` on both bundles (decisions.md, Scalability).

## Squash

`git tag issue-321/pre-squash`; `git reset --soft <base>`; one commit with the
README's message.

## Reports

- `plans/decision-journal.md`: one row: mechanism and result per issue, the
  extra findings, gates, accepted-row and toward-native changes.
- `.agent-notes/issue-321.md`: novel observations only (the static buffer and
  `agedge`'s strict rules are candidates).
- `gh issue comment 321`: issues resolved, verdict counts, the extra findings.
- `gh issue comment 379`: resolved on this branch; what is left for the merge
  with `main` (AD-1). Do not change its labels: the maintainer decides.
- `gh issue comment 385`: what this mission changed in the files it will touch
  (`concat` drops the mark; edge keys are `Edge.name`).
- Two defects outside these files. Follow the queue rules' search first:
  - `C: lib/cgraph/edge.c:agedge`: the public `addEdge` and the builder make a
    second edge for a repeated key, and ignore the key in a strict graph.
  - `C: lib/common/utils.c:fillMap`: a nameless cluster's key is the static
    buffer, so `lhead="%3"` finds nothing in C (b07).
