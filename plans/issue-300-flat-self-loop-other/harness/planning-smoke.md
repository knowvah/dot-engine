# Planning smoke (base `cf01e5ac`, 2026-12-02)

## Probe: the six named inputs

Native 16.1.2 carried (`GVBINDIR=/tmp/ghl1612-carried`) versus the port on base,
and the port with a scratch filter (the `ND_other` loop test gained
`e.head !== e.tail`; reverted, never committed). Cells are diff lines against
native after removing the generator comment and the `<svg>` line wrap; json is
compared by parsed value (`probe/jnorm.mjs`). Native exit 0 on every cell;
native stderr empty except `2759`/`2759_1` (the two `already in a rankset`
warnings).

| id | format | base | scratch |
|---|---|---|---|
| `2870_0` | svg / xdot / plain / json | 0 / 0 / 0 / 0 | 0 / 0 / 0 / 0 |
| `2870_1` | svg / xdot / plain / json | 0 / 0 / 0 / 0 | 0 / 0 / 0 / 0 |
| `2870_2` | svg / xdot / plain / json | 0 / 0 / 0 / 0 | 0 / 0 / 0 / 0 |
| `2870_3` | svg / xdot / plain / json | throws (72 / 64 / 12 / 735) | 0 / 0 / 0 / 0 |
| `2759` | svg / xdot / plain / json | 0 / 0 / 0 / 29 | 0 / 0 / 0 / 29 |
| `2759_1` | svg / xdot / plain / json | 0 / 0 / 0 / 29 | 0 / 0 / 0 / 29 |

`2759`/`2759_1` json: a missing cluster `_draw_`, already `diverged` in
`test/corpus/json-parity.json` (`cluster:cluster/_draw_[missing]`); not this
issue, unchanged by the fix. `-Tdot` and cmapx were not probed at planning
(T2 covers them).

Base throw: `TypeError: Cannot read properties of undefined (reading 'info')` at
`recomputeMaxht` (`src/layout/dot/position-ycoords.ts:142`) ←
`setYcoordsInitial` ← `setYcoords` ← `dotPosition`'s `flatEdges` re-run.

Probe-a and probe-h of `src/layout/dot/flat-other-label.test.ts`: native 16.1.1
carried and 16.1.2 carried give byte-equal svg and plain (the abomination's
empty rank does not move any output there).

Unit suite under the scratch filter: 633 files, 1 failed / 16333 passed. The
failure is `flat.branch.test.ts > returns true for a labeled self-loop in other`.

Scripts: `probe/probe.mts <outdir> <ids…>` (port renders; `.mts` so tsx loads it
as ESM from any directory; a `.ts` outside the repo resolves `src/` as CommonJS
and fails), `probe/cmp.sh <dirA> <dirB> <ids…>`, `probe/jnorm.mjs`.

The table's commands, from the repository root (planning ran the scripts from
a scratch directory; as committed they render the checkout they sit in):

```sh
P=plans/issue-300-flat-self-loop-other/harness/probe
T=~/git/graphviz-16.1.2/tests
IDS="2870_0 2870_1 2870_2 2870_3 2759 2759_1"
mkdir -p $R/native $R/port
for id in $IDS; do for f in svg xdot plain json; do
  GVBINDIR=/tmp/ghl1612-carried ~/git/sseely/graphviz-carried-1612/build/cmd/dot/dot \
    -T$f $T/$id.dot > $R/native/$id.$f
done; done
npx tsx $P/probe.mts $R/port $IDS
bash $P/cmp.sh $R/native $R/port $IDS
```

Re-run by the mission's review on the head, this prints the `scratch` column
(0 everywhere, 29 for the two `2759` json cells). On the base, `probe.mts`
exits 1 and `cmp.sh` prints `ERR` for the four `2870_3` cells: since the
review a recorded throw is an error, where the table's `throws (72 / 64 / 12 /
735)` are the diff-line counts the first version of `cmp.sh` gave for the
`THREW …` text against native's output.

## Reach

Temporary instrumentation (reverted): `needsAbomination` computed both scans,
the 16.1.1 one and the filtered one, and printed `P300REACH` when they
disagreed. `probe/reach.mts` rendered each of the 994 applicable dot ids
`-Tplain` (`xargs -P 4`, 60 s timeout per id).

Planning's command line and its instrumentation were not kept. One render is
`npx tsx probe/reach.mts <input.dot>` on a tree that has the instrumentation;
the hits are the `P300REACH` lines on its stderr. The repeatable form of the
scan is T2's, on a bundle, with the patch it applies committed:
[survey.md](survey.md#reproduce).

[reach-all.txt](reach-all.txt) is planning's result, one `<id> <hits>` row per
id. It has no status column, so it cannot show an id that timed out, aborted
or threw: such an id reads `0`, like a render that finished without a hit.
[reach-head.txt](reach-head.txt), T2's scan of the head, has the status
column: 16 ids did not finish there and 7 threw, and
[survey.md](survey.md#gate-6-the-reach-set) shows why none of them can reach
the change. The two files agree on every id's hit count.

**Reach set: 5 ids.** `2759`, `2759_1`, `2870_0`, `2870_1`, `2870_3`. Each
hit once. All five are in the probe table above. Only `2870_3`'s output
changes; the other four drop an abomination whose empty rank moved nothing.

Cross-check for timeouts: a parse-only pass (`probe/loops.mts`) lists the 59
ids whose root graph has a self-loop with a non-empty edge-level `label`. Three
inputs failed that quick parse: `1411`, `imagepath_test-base`, `share-b545`.
All 59 were re-run with a 120 s timeout and their exit codes recorded: every
one exited 0, and the hits are the same 5. A label inherited only from an
`edge [label=…]` default is not in the parse-only list; the full scan covers
those unless the id timed out there.

The parse-only pass is `npx tsx probe/loops.mts` (it reads the manifest's
applicable dot ids itself). Run by the review on the head it prints 59 lines:
56 ids with a labeled self-loop and the three `PARSEFAIL` ids, so the 59 above
reads as that line count. The 120 s re-run was not kept as a command; its
equivalent is `node probe/reach-scan.mjs <repo> <instrumented-bundle.mjs>
<out.txt> 120000 <id …>` with those ids.

Goldens: the 7 inputs under `test/golden/inputs/` with a labeled self-loop
(`dot-gap-selfloop-record-html`, `dot-pack-selfloop`, `pt-issue-25-delasa`,
`pt-issue-26-cobumi`, `pt-issue-26-selfloop-bisect`,
`pt-issue-26-selfloop-cluster`, `pt-issue-26-selfloop-min`) give byte-equal
svg and plain on base and under the scratch filter.

No command was kept for this. The review repeated it with the base and head
bundles of [survey.md](survey.md#reproduce), once per input, and each of the
seven gave `jobs 2: identical 2, diffs 0, capped 0`:

```sh
BD_ENGINES=dot BD_FORMATS=svg,plain npx tsx test/tools/bytediff.ts \
  $R/base.mjs $R/head.mjs --file test/golden/inputs/<name>.dot $R/gold.json
```

Smoke list (`~/git/knowvah/dot-engine/.claude/queue-smoke-ids.txt`, 49 lines)
holds none of the reach ids, so gate 5 is expected to show 0 changed outputs
(`grep -nxE '2759|2759_1|2870_0|2870_1|2870_3'` on it prints nothing).
