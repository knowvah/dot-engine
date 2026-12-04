# T2 survey: gate 5 and gate 6 (2026-12-02)

Base `cf01e5ac`. The head was measured twice, with the same numbers both
times:

- by T2, on `1c2474b2` (T1's commit). `1c2474b2`, and the `142789f9` and
  `4fa347d9` the journal cites, are per-task commits that are reachable only
  through the local tag `issue-300/pre-squash`; that tag's tree equals the
  squashed commit's as it first landed.
- by the mission's code review, on the squashed commit as the review amended
  it (tests, comments and this harness changed; `src/layout/dot/flat.ts` did
  not). The data files committed here are from this run, and
  [Reproduce](#reproduce) gives its commands.

Oracle: native 16.1.2 carried,
`~/git/sseely/graphviz-carried-1612/build/cmd/dot/dot`,
`GVBINDIR=/tmp/ghl1612-carried`; `oraclePreflight` passed before the runs.
Attribution only: native 16.1.1 carried,
`~/git/sseely/graphviz-carried/build/cmd/dot/dot`,
`GVBINDIR=/tmp/ghl1611-carried` (`classify.mjs`'s `OLD_*` defaults). Load
average, read with `uptime` before the native runs, was 2.7 to 6.1 at T2 and
1.6 to 5.3 at the review (limit 12).

## Gate 5: smoke bytediff

`npx tsx test/tools/bytediff.ts base.mjs head.mjs
~/git/knowvah/dot-engine/.claude/queue-smoke-ids.txt smoke.json` (49 ids, all
engines, svg, xdot, json, plain, cmapx):

**jobs 1960: identical 1960, diffs 0, capped 0.** No changed output, so there
are no accepted-row changes and no toward-native changes to list.

The smoke list holds none of the reach ids below, so this result alone does
not show that the two bundles differ. Two checks do. Their sha256 differ
(base `73ed1488f9d6…`, head `7e209d085f08…` at the review). And the same
bytediff over the six survey ids on `dot` gives **jobs 30: identical 25,
diffs 5**, the five formats of `2870_3`, where the base throws and the head
renders; gate 6 below scores those five against native.

## Gate 6: the reach set

How the ids were chosen: the change can only alter a layout where
`needsAbomination`'s gate is open and rank 0's scan was true at 16.1.1 and is
false with the loop filter. A scratch copy of the head (never committed,
removed afterwards) took `probe/reach-instrument.patch`, which runs both scans
and prints `P300REACH` when they disagree. `probe/reach-scan.mjs` rendered
every applicable `dot` manifest id (994) `-Tplain` on a bundle of that tree,
one process per id, 60 s cap. Result: [reach-head.txt](reach-head.txt), one
`<id> <hits> <status>` row per id; the status is the render's exit code (3
when it threw), the signal that ended it, or `TIMEOUT`.

<!-- Code review: probe/reach-instrument.patch applies only to a tree whose
     flat.ts has the skipLoops-parameter hasNonAdjacentLabel; planning's scan
     used different, uncommitted instrumentation. Revisit if flat.ts is
     refactored or the scan is rerun on another base. -->

**Reach set: 5 ids**, `2759`, `2759_1`, `2870_0`, `2870_1`, `2870_3`, one hit
each. It equals planning's set ([planning-smoke.md](planning-smoke.md#reach)).

Of the other 989 ids, 966 rendered, 7 threw and 16 did not finish. None of
the 23 can be in the reach set, because the filter cannot change a scan
without a labeled self-loop:

- 16 did not finish: `1864` (SIGABRT) and 15 at the 60 s cap (`1652`, `1718`,
  `2064`, `2095_1`, `2108`, `2343`, `2371`, `2475_1`, `2593`, `2621`, `2646`,
  `2834`, `graphs-b100`, `tree-share-examples-4elt`,
  `tree-share-examples-world`). `probe/loops-any.mjs` parsed each: the 15
  have no self-loop at all, and `1864` has 198 self-loops with no `label`
  (own or inherited; no edge of the graph has one).
- 7 threw (status 3; the scan did not record these before the review): `1411`,
  `imagepath_test-base` and `share-b545` do not parse, so no layout runs;
  `1783`, `2746`, `2761` and `2761_1` parse and have no self-loop
  (`probe/loops-any.mjs`).

## Gate 6: base and head against native

`classify.mjs` (copied from #298's; its header lists what differs) rendered
the 5 reach ids and `2870_2` (the sixth input the issue names) on svg, xdot,
`-Tdot`, plain, json and cmapx with native 16.1.2 carried, native 16.1.1
carried (attribution) and the port, once with the base checkout's port and
once with the head's, and scored them with the walkers' comparators. Raw rows:
[classify-base.json](classify-base.json), [classify-head.json](classify-head.json)
(each run's `classify.json`, renamed). `survey-table.mjs` made the table. Diff
lines are `diff` lines of the port's output against native's (svg: minus the
generator comment and the `<svg>` tag's line wrap; json: by sorted value).

| id | format | native 16.1.2 | base verdict | head verdict | diff lines vs native (base → head) |
|---|---|---|---|---|---|
| `2759` | svg | ok, exit 0 | conformant | conformant | 0 → 0 |
| `2759` | xdot | ok, exit 0 | conformant | conformant | 0 → 0 |
| `2759` | dot | ok, exit 0 | conformant | conformant | 0 → 0 |
| `2759` | plain | ok, exit 0 | conformant | conformant | 0 → 0 |
| `2759` | json | ok, exit 0 | diverged (2 comparator diffs) | diverged (2 comparator diffs) | 29 → 29 |
| `2759` | cmapx | ok, exit 0 | conformant | conformant | 0 → 0 |
| `2759_1` | svg | ok, exit 0 | conformant | conformant | 0 → 0 |
| `2759_1` | xdot | ok, exit 0 | conformant | conformant | 0 → 0 |
| `2759_1` | dot | ok, exit 0 | conformant | conformant | 0 → 0 |
| `2759_1` | plain | ok, exit 0 | conformant | conformant | 0 → 0 |
| `2759_1` | json | ok, exit 0 | diverged (2 comparator diffs) | diverged (2 comparator diffs) | 29 → 29 |
| `2759_1` | cmapx | ok, exit 0 | conformant | conformant | 0 → 0 |
| `2870_0` | svg | ok, exit 0 | conformant | conformant | 0 → 0 |
| `2870_0` | xdot | ok, exit 0 | conformant | conformant | 0 → 0 |
| `2870_0` | dot | ok, exit 0 | conformant | conformant | 0 → 0 |
| `2870_0` | plain | ok, exit 0 | conformant | conformant | 0 → 0 |
| `2870_0` | json | ok, exit 0 | conformant | conformant | 0 → 0 |
| `2870_0` | cmapx | ok, exit 0 | conformant | conformant | 0 → 0 |
| `2870_1` | svg | ok, exit 0 | conformant | conformant | 0 → 0 |
| `2870_1` | xdot | ok, exit 0 | conformant | conformant | 0 → 0 |
| `2870_1` | dot | ok, exit 0 | conformant | conformant | 0 → 0 |
| `2870_1` | plain | ok, exit 0 | conformant | conformant | 0 → 0 |
| `2870_1` | json | ok, exit 0 | conformant | conformant | 0 → 0 |
| `2870_1` | cmapx | ok, exit 0 | conformant | conformant | 0 → 0 |
| `2870_3` | svg | ok, exit 0 | errored: Cannot read properties of undefined (reading 'info') | conformant | - → 0 |
| `2870_3` | xdot | ok, exit 0 | errored: Cannot read properties of undefined (reading 'info') | conformant | - → 0 |
| `2870_3` | dot | ok, exit 0 | errored: Cannot read properties of undefined (reading 'info') | conformant | - → 0 |
| `2870_3` | plain | ok, exit 0 | errored: Cannot read properties of undefined (reading 'info') | conformant | - → 0 |
| `2870_3` | json | ok, exit 0 | errored: Cannot read properties of undefined (reading 'info') | conformant | - → 0 |
| `2870_3` | cmapx | ok, exit 0 | errored: Cannot read properties of undefined (reading 'info') | conformant | - → 0 |
| `2870_2` | svg | ok, exit 0 | conformant | conformant | 0 → 0 |
| `2870_2` | xdot | ok, exit 0 | conformant | conformant | 0 → 0 |
| `2870_2` | dot | ok, exit 0 | conformant | conformant | 0 → 0 |
| `2870_2` | plain | ok, exit 0 | conformant | conformant | 0 → 0 |
| `2870_2` | json | ok, exit 0 | conformant | conformant | 0 → 0 |
| `2870_2` | cmapx | ok, exit 0 | conformant | conformant | 0 → 0 |

**Result.** No (id, format) that was conformant on base is anything else on
head. `2870_3` goes from a throw on all six formats to conformant on all six;
its xdot, `-Tdot`, plain and cmapx outputs are byte-equal to native's, and its
svg and json differ only in the port's own formatting (generator comment,
`<svg>` wrap, json white space and key order). The only outputs that differ
between base and head are `2870_3`'s six. `2759` and `2759_1` json stay
`diverged` with the same 2 comparator diffs (`cluster:cluster/_draw_[missing]`,
already in `test/corpus/json-parity.json`; not this issue) and the same 29
diff lines: the row does not grow.

Native 16.1.1 carried dies on SIGSEGV on `2870_3` on every format, and equals
16.1.2 on the other five ids (`nativeMoved=false`). stderr: equal to native's
(empty) on the four `2870_*` ids; on `2759` and `2759_1` the port prints the
two `already in a rankset` warnings with an empty cluster name where native
has `%1` (issue #225), unchanged from base.

The review's re-run gave the same 36 rows, field for field, in both json
files, and the same table.

## Reproduce

From the repository root, on the commit to measure. `$R` must be a real path:
on macOS `$TMPDIR` goes through a symlink, which the cmapx worker cannot be
started through (`.agent-notes/issue-300.md`, issue #350).

```sh
R=$(cd "$TMPDIR" && pwd -P)/i300 && mkdir -p $R/base $R/instr
H=plans/issue-300-flat-self-loop-other/harness

# The base tree (a copy of the commit, not a git worktree) and both bundles.
# A fresh tree needs the generated parser before it can build.
git archive cf01e5ac | tar -x -C $R/base
ln -s $PWD/node_modules $R/base/node_modules
(cd $R/base && npm run parser:regen && npm run build:js)
cp $R/base/dist/index.js $R/base.mjs
npm run build:js && cp dist/index.js $R/head.mjs
shasum -a 256 $R/base.mjs $R/head.mjs

# Gate 5, then the same over the survey ids.
npx tsx test/tools/bytediff.ts $R/base.mjs $R/head.mjs \
  ~/git/knowvah/dot-engine/.claude/queue-smoke-ids.txt $R/smoke.json
printf '%s dot\n' 2759 2759_1 2870_0 2870_1 2870_2 2870_3 > $R/ids.txt
npx tsx test/tools/bytediff.ts $R/base.mjs $R/head.mjs $R/ids.txt $R/reach-bd.json

# Gate 6, the reach scan: an instrumented copy of the head, as a bundle.
rsync -a --exclude node_modules --exclude dist --exclude .git ./ $R/instr/
ln -s $PWD/node_modules $R/instr/node_modules
(cd $R/instr && patch -p1 < $H/probe/reach-instrument.patch &&
  npm run parser:regen && npm run build:js)
cp $R/instr/dist/index.js $R/instr.mjs
node $H/probe/reach-scan.mjs $PWD $R/instr.mjs $R/reach-head.txt 60000
node $H/probe/loops-any.mjs $PWD $R/instr.mjs 1864 1652   # … each id that did not finish or threw

# Gate 6, the survey: base, head, table.
CLASSIFY_PORT_REPO=$R/base npx tsx $H/classify.mjs $R/cls-base
npx tsx $H/classify.mjs $R/cls-head
node $H/survey-table.mjs $R/cls-base $R/cls-head
```

`reach-scan.mjs` exits 1 here, because 16 ids do not finish; its last lines
name them. What is not committed: the bundles, `smoke.json`, and the per-unit
`<id>.dot.<format>.<who>.{out,err}` files `classify.mjs` writes, which
`survey-table.mjs` reads for the diff-line column. `classify-*.json` record
`bytesEqual` for `-Tdot`, plain and cmapx; the xdot comparator records none,
so `2870_3`'s xdot was checked with `cmp` on its `port.out` and `n1612.out`
(equal). The smoke list at the review: 49 lines, sha256 `07af3ba6a66a…`.
