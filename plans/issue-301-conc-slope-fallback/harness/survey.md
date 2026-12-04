# T3 survey: gate 5 and gate 6 (2026-12-02)

Base `62434299`, head `c85257e4` (T2's commit, reachable only through the
local tag `issue-301/pre-squash` after the squash, which is not pushed; the
squashed commit's `src/` differs from it in comments and tests only).

Oracle: native 16.1.2 carried,
`~/git/sseely/graphviz-carried-1612/build/cmd/dot/dot`,
`GVBINDIR=/tmp/ghl1612-carried`; `oraclePreflight` passed before the runs.
Attribution only: native 16.1.1 carried,
`~/git/sseely/graphviz-carried/build/cmd/dot/dot`,
`GVBINDIR=/tmp/ghl1611-carried` (`classify.mjs`'s `OLD_*` defaults). Load
average, read with `uptime` before each native run, was 6.8 to 7.9 (limit 12).

## Gate 5: smoke bytediff

`npx tsx test/tools/bytediff.ts base.mjs head.mjs
~/git/knowvah/dot-engine/.claude/queue-smoke-ids.txt smoke.json` (49 ids, all
engines, svg, xdot, json, plain, cmapx):

**jobs 1960: identical 1960, diffs 0, capped 0.** No changed output, so there
are no accepted-row changes and no toward-native changes to list.

The smoke list holds one `concentrate=true` id (`graphs-b56`) and neither
reach id, so this result alone does not show that the two bundles differ.
Their sha256 do (base `7e209d085f08…`, head `fb7e4f07e2c3…`). The same
bytediff over the 21 survey ids on `dot` gives **jobs 105: identical 105,
diffs 0, capped 0**: the change moves no output there either, the reach ids
included. That is the expected result, not a missed change; see
[why nothing moves](#why-nothing-moves).

## Gate 6: the reach set

How the ids were chosen. The change reaches an input when an `endSeg` call's
merge test differs between `chainEdge.head` and `portEdge.head`, or when
`concSlope` sees a zero count. `splineMerge` is true only for a virtual node
with more than one in or out fast edge. `concentrate=true` is what gives a
chain vnode a second edge (`lib/dotgen/conc.c:mergevirtual`). A flat label
vnode has two out edges as well, but they are `FLATORDER`, which `dot_splines`
skips, and no chain ends on one. So the candidates are the applicable dot
corpus ids whose input sets `concentrate=true`. Re-derived from
`test/corpus/corpus-manifest.json` and the inputs: 21 ids, the same list as
planning's, and no corpus input mentions `concentrate` with any other value.

`probe/reach.mts` with `probe/reach-instrument.patch`'s two counters, applied
by hand to a scratch worktree of the head (planning cut the patch against the
base, and neither hunk applied: T1 moved the `concSlope` context and T2
changed the `endPath` line), over those 21 ids and the 11 goldens that set
`concentrate=true`: [reach-head.jsonl](reach-head.jsonl). **Only `2764` and
`2764_1` reach**, one `endSeg` call each, and `concSlope` sees one zero count
on each: `Ho0er0est`, `cntIn` 2, `cntOut` 0. That is planning's set (stop 5
does not apply). No input reaches the `cnt_in == 0` branch; T1's unit tests
are its only coverage.

The review re-ran the scan with a patch that applies to the committed source
and a probe that cannot mistake a tree without the patch for an input that
reaches nothing (it exits 2). [reach-head.jsonl](reach-head.jsonl) is that
run: the same two ids, and each row now carries the call totals. Over the 32
inputs `endSeg` runs 180 times: 171 from `finishChain` (55 with a true merge
test), 7 from `closeSmodeSeg` and 2 from `closeDeadEnd` (none with a true merge
test), and `concSlope` runs 98 times. Fifteen inputs make no `endSeg` call at
all (no multi-rank chain is routed that way), so their zeros say nothing
about the merge test; the other 17 do.

## Gate 6: base and head against native

`classify.mjs` (copied from #300's harness) renders native 16.1.2 carried,
native 16.1.1 carried and the port for each of the 21 ids on svg, xdot,
`-Tdot`, plain, json and cmapx, and scores the port with the corpus walkers'
comparators. It ran once with `CLASSIFY_PORT_REPO` at a scratch worktree of
the base and once on the head: [classify-base.json](classify-base.json),
[classify-head.json](classify-head.json). `survey-table.mjs` built the table.
The two JSON files are byte-identical (`cmp`), which is the result: nothing
the harness records differs between base and head. They are evidence only.
The table's diff-line column is counted from the saved `*.out` files of the
two runs, which are not committed, so rebuilding the table means re-running
`classify.mjs` ([Reproduce](#reproduce)).

**126 rows, none changed.** The port's output is byte-equal between base and
head on all 126 (`cmp` of the saved `*.port.out` files), which also covers
`-Tdot`, the format bytediff does not render.

- 119 rows are conformant on base and head with 0 diff lines against native.
- `1436` json is conformant on both with 35 diff lines on both (inside the
  comparator's tolerance; not this mission's).
- The 6 rows of `2825` have no native reference: native 16.1.2 reports
  `rebuild_vlists: lead is null for rank 1` and writes nothing (exit 1), a
  [16.1.2 render skip](../../../docs/known-divergences.md#render-skip-16-1-2),
  issue #299. The port's six outputs are byte-equal between base and head.

No format conformant on base is non-conformant on head, and no diverged row
grows. `2764` and `2764_1` are conformant on all six formats on both. Native
16.1.1 carried dies on SIGSEGV on those two ids on every format (the crash
#2764 reported); on the other 19 ids 16.1.1 and 16.1.2 agree wherever 16.1.2
renders.

stderr equals native's on 104 of 126 rows, the same rows on base and head.
The 22 that differ are rows of `2183`, `2764`, `2764_1`, `2765`, `2825`, `graphs-b15`
and `graphs-b56`; on `2764` and `2764_1` the port lacks native's five
`port 0 unrecognized` warnings (issue #216). None is this mission's.

## Why nothing moves

On `2764` and `2764_1` the head constrains an end slope the base left free,
and the drawing is still the same. T2's trace: the hackflag edge
`Ho0er0tra0e0o0top -> Ho0er0est` routes as two beziers that meet at (127, 37),
where the path enters the head's own end box. The end slope shapes only the
second bezier (its third control point is (140.91, 25.23) constrained and
(135, 18.5) unconstrained). That bezier lies inside the record head, so
`clip_and_install`'s head loop steps past it and clips the first bezier at
the node boundary. Native does the same: its `pos` ends at `e,168.87,37.446`,
the same point after the layout's 42-point translation. The four `conc_slope`
returns are pinned in `src/layout/dot/conc-slope-2764.test.ts`, which is the
only place the change is observable on the corpus.

## The table

| id | format | native 16.1.2 | base verdict | head verdict | diff lines vs native (base → head) |
|---|---|---|---|---|---|
| `2764` | svg | ok, exit 0 | conformant | conformant | 0 → 0 |
| `2764` | xdot | ok, exit 0 | conformant | conformant | 0 → 0 |
| `2764` | dot | ok, exit 0 | conformant | conformant | 0 → 0 |
| `2764` | plain | ok, exit 0 | conformant | conformant | 0 → 0 |
| `2764` | json | ok, exit 0 | conformant | conformant | 0 → 0 |
| `2764` | cmapx | ok, exit 0 | conformant | conformant | 0 → 0 |
| `2764_1` | svg | ok, exit 0 | conformant | conformant | 0 → 0 |
| `2764_1` | xdot | ok, exit 0 | conformant | conformant | 0 → 0 |
| `2764_1` | dot | ok, exit 0 | conformant | conformant | 0 → 0 |
| `2764_1` | plain | ok, exit 0 | conformant | conformant | 0 → 0 |
| `2764_1` | json | ok, exit 0 | conformant | conformant | 0 → 0 |
| `2764_1` | cmapx | ok, exit 0 | conformant | conformant | 0 → 0 |
| `1367` | svg | ok, exit 0 | conformant | conformant | 0 → 0 |
| `1367` | xdot | ok, exit 0 | conformant | conformant | 0 → 0 |
| `1367` | dot | ok, exit 0 | conformant | conformant | 0 → 0 |
| `1367` | plain | ok, exit 0 | conformant | conformant | 0 → 0 |
| `1367` | json | ok, exit 0 | conformant | conformant | 0 → 0 |
| `1367` | cmapx | ok, exit 0 | conformant | conformant | 0 → 0 |
| `1436` | svg | ok, exit 0 | conformant | conformant | 0 → 0 |
| `1436` | xdot | ok, exit 0 | conformant | conformant | 0 → 0 |
| `1436` | dot | ok, exit 0 | conformant | conformant | 0 → 0 |
| `1436` | plain | ok, exit 0 | conformant | conformant | 0 → 0 |
| `1436` | json | ok, exit 0 | conformant | conformant | 35 → 35 |
| `1436` | cmapx | ok, exit 0 | conformant | conformant | 0 → 0 |
| `1453` | svg | ok, exit 0 | conformant | conformant | 0 → 0 |
| `1453` | xdot | ok, exit 0 | conformant | conformant | 0 → 0 |
| `1453` | dot | ok, exit 0 | conformant | conformant | 0 → 0 |
| `1453` | plain | ok, exit 0 | conformant | conformant | 0 → 0 |
| `1453` | json | ok, exit 0 | conformant | conformant | 0 → 0 |
| `1453` | cmapx | ok, exit 0 | conformant | conformant | 0 → 0 |
| `167` | svg | ok, exit 0 | conformant | conformant | 0 → 0 |
| `167` | xdot | ok, exit 0 | conformant | conformant | 0 → 0 |
| `167` | dot | ok, exit 0 | conformant | conformant | 0 → 0 |
| `167` | plain | ok, exit 0 | conformant | conformant | 0 → 0 |
| `167` | json | ok, exit 0 | conformant | conformant | 0 → 0 |
| `167` | cmapx | ok, exit 0 | conformant | conformant | 0 → 0 |
| `2087` | svg | ok, exit 0 | conformant | conformant | 0 → 0 |
| `2087` | xdot | ok, exit 0 | conformant | conformant | 0 → 0 |
| `2087` | dot | ok, exit 0 | conformant | conformant | 0 → 0 |
| `2087` | plain | ok, exit 0 | conformant | conformant | 0 → 0 |
| `2087` | json | ok, exit 0 | conformant | conformant | 0 → 0 |
| `2087` | cmapx | ok, exit 0 | conformant | conformant | 0 → 0 |
| `2183` | svg | ok, exit 0 | conformant | conformant | 0 → 0 |
| `2183` | xdot | ok, exit 0 | conformant | conformant | 0 → 0 |
| `2183` | dot | ok, exit 0 | conformant | conformant | 0 → 0 |
| `2183` | plain | ok, exit 0 | conformant | conformant | 0 → 0 |
| `2183` | json | ok, exit 0 | conformant | conformant | 0 → 0 |
| `2183` | cmapx | ok, exit 0 | conformant | conformant | 0 → 0 |
| `2361` | svg | ok, exit 0 | conformant | conformant | 0 → 0 |
| `2361` | xdot | ok, exit 0 | conformant | conformant | 0 → 0 |
| `2361` | dot | ok, exit 0 | conformant | conformant | 0 → 0 |
| `2361` | plain | ok, exit 0 | conformant | conformant | 0 → 0 |
| `2361` | json | ok, exit 0 | conformant | conformant | 0 → 0 |
| `2361` | cmapx | ok, exit 0 | conformant | conformant | 0 → 0 |
| `2368` | svg | ok, exit 0 | conformant | conformant | 0 → 0 |
| `2368` | xdot | ok, exit 0 | conformant | conformant | 0 → 0 |
| `2368` | dot | ok, exit 0 | conformant | conformant | 0 → 0 |
| `2368` | plain | ok, exit 0 | conformant | conformant | 0 → 0 |
| `2368` | json | ok, exit 0 | conformant | conformant | 0 → 0 |
| `2368` | cmapx | ok, exit 0 | conformant | conformant | 0 → 0 |
| `2368_1` | svg | ok, exit 0 | conformant | conformant | 0 → 0 |
| `2368_1` | xdot | ok, exit 0 | conformant | conformant | 0 → 0 |
| `2368_1` | dot | ok, exit 0 | conformant | conformant | 0 → 0 |
| `2368_1` | plain | ok, exit 0 | conformant | conformant | 0 → 0 |
| `2368_1` | json | ok, exit 0 | conformant | conformant | 0 → 0 |
| `2368_1` | cmapx | ok, exit 0 | conformant | conformant | 0 → 0 |
| `2559` | svg | ok, exit 0 | conformant | conformant | 0 → 0 |
| `2559` | xdot | ok, exit 0 | conformant | conformant | 0 → 0 |
| `2559` | dot | ok, exit 0 | conformant | conformant | 0 → 0 |
| `2559` | plain | ok, exit 0 | conformant | conformant | 0 → 0 |
| `2559` | json | ok, exit 0 | conformant | conformant | 0 → 0 |
| `2559` | cmapx | ok, exit 0 | conformant | conformant | 0 → 0 |
| `2765` | svg | ok, exit 0 | conformant | conformant | 0 → 0 |
| `2765` | xdot | ok, exit 0 | conformant | conformant | 0 → 0 |
| `2765` | dot | ok, exit 0 | conformant | conformant | 0 → 0 |
| `2765` | plain | ok, exit 0 | conformant | conformant | 0 → 0 |
| `2765` | json | ok, exit 0 | conformant | conformant | 0 → 0 |
| `2765` | cmapx | ok, exit 0 | conformant | conformant | 0 → 0 |
| `2765_1` | svg | ok, exit 0 | conformant | conformant | 0 → 0 |
| `2765_1` | xdot | ok, exit 0 | conformant | conformant | 0 → 0 |
| `2765_1` | dot | ok, exit 0 | conformant | conformant | 0 → 0 |
| `2765_1` | plain | ok, exit 0 | conformant | conformant | 0 → 0 |
| `2765_1` | json | ok, exit 0 | conformant | conformant | 0 → 0 |
| `2765_1` | cmapx | ok, exit 0 | conformant | conformant | 0 → 0 |
| `2825` | svg | incomplete (exit 1), exit 1 | native incomplete (exit 1) | native incomplete (exit 1) | no reference → no reference |
| `2825` | xdot | incomplete (exit 1), exit 1 | native incomplete (exit 1) | native incomplete (exit 1) | no reference → no reference |
| `2825` | dot | incomplete (exit 1), exit 1 | native incomplete (exit 1) | native incomplete (exit 1) | no reference → no reference |
| `2825` | plain | incomplete (exit 1), exit 1 | native incomplete (exit 1) | native incomplete (exit 1) | no reference → no reference |
| `2825` | json | incomplete (exit 1), exit 1 | native incomplete (exit 1) | native incomplete (exit 1) | no reference → no reference |
| `2825` | cmapx | incomplete (exit 1), exit 1 | native incomplete (exit 1) | native incomplete (exit 1) | no reference → no reference |
| `graphs-b135` | svg | ok, exit 0 | conformant | conformant | 0 → 0 |
| `graphs-b135` | xdot | ok, exit 0 | conformant | conformant | 0 → 0 |
| `graphs-b135` | dot | ok, exit 0 | conformant | conformant | 0 → 0 |
| `graphs-b135` | plain | ok, exit 0 | conformant | conformant | 0 → 0 |
| `graphs-b135` | json | ok, exit 0 | conformant | conformant | 0 → 0 |
| `graphs-b135` | cmapx | ok, exit 0 | conformant | conformant | 0 → 0 |
| `graphs-b15` | svg | ok, exit 0 | conformant | conformant | 0 → 0 |
| `graphs-b15` | xdot | ok, exit 0 | conformant | conformant | 0 → 0 |
| `graphs-b15` | dot | ok, exit 0 | conformant | conformant | 0 → 0 |
| `graphs-b15` | plain | ok, exit 0 | conformant | conformant | 0 → 0 |
| `graphs-b15` | json | ok, exit 0 | conformant | conformant | 0 → 0 |
| `graphs-b15` | cmapx | ok, exit 0 | conformant | conformant | 0 → 0 |
| `graphs-b56` | svg | ok, exit 0 | conformant | conformant | 0 → 0 |
| `graphs-b56` | xdot | ok, exit 0 | conformant | conformant | 0 → 0 |
| `graphs-b56` | dot | ok, exit 0 | conformant | conformant | 0 → 0 |
| `graphs-b56` | plain | ok, exit 0 | conformant | conformant | 0 → 0 |
| `graphs-b56` | json | ok, exit 0 | conformant | conformant | 0 → 0 |
| `graphs-b56` | cmapx | ok, exit 0 | conformant | conformant | 0 → 0 |
| `graphs-b62` | svg | ok, exit 0 | conformant | conformant | 0 → 0 |
| `graphs-b62` | xdot | ok, exit 0 | conformant | conformant | 0 → 0 |
| `graphs-b62` | dot | ok, exit 0 | conformant | conformant | 0 → 0 |
| `graphs-b62` | plain | ok, exit 0 | conformant | conformant | 0 → 0 |
| `graphs-b62` | json | ok, exit 0 | conformant | conformant | 0 → 0 |
| `graphs-b62` | cmapx | ok, exit 0 | conformant | conformant | 0 → 0 |
| `graphs-b69` | svg | ok, exit 0 | conformant | conformant | 0 → 0 |
| `graphs-b69` | xdot | ok, exit 0 | conformant | conformant | 0 → 0 |
| `graphs-b69` | dot | ok, exit 0 | conformant | conformant | 0 → 0 |
| `graphs-b69` | plain | ok, exit 0 | conformant | conformant | 0 → 0 |
| `graphs-b69` | json | ok, exit 0 | conformant | conformant | 0 → 0 |
| `graphs-b69` | cmapx | ok, exit 0 | conformant | conformant | 0 → 0 |
| `graphs-b71` | svg | ok, exit 0 | conformant | conformant | 0 → 0 |
| `graphs-b71` | xdot | ok, exit 0 | conformant | conformant | 0 → 0 |
| `graphs-b71` | dot | ok, exit 0 | conformant | conformant | 0 → 0 |
| `graphs-b71` | plain | ok, exit 0 | conformant | conformant | 0 → 0 |
| `graphs-b71` | json | ok, exit 0 | conformant | conformant | 0 → 0 |
| `graphs-b71` | cmapx | ok, exit 0 | conformant | conformant | 0 → 0 |

## Review re-run

The review changed comments and tests in `src/` and the harness scripts, so
gates 5 and 6 were run again on the reviewed tree (load average 8 to 10 for
the native runs; `oraclePreflight` and the new 16.1.1 preflight passed).

- The built bundle is sha256-equal to the head bundle above
  (`fb7e4f07e2c3…`): the library did not change.
- Smoke bytediff, base against the reviewed head: **jobs 1960: identical
  1960, diffs 0, capped 0.**
- `classify.mjs` (with the worker-fault and 16.1.1-preflight changes) on the
  reviewed head and on a fresh worktree of the base: 126 units each, exit 0,
  no harness fault. Both `classify.json` files are byte-equal to the committed
  ones, the port's 126 saved outputs are byte-equal between base and head, and
  the changed `survey-table.mjs` prints the table above byte for byte (exit
  0).
- The reach scan, with the patch and probe as they are now: `2764` and
  `2764_1` only ([reach-head.jsonl](reach-head.jsonl)).
- Native's `conc_slope` returns on `2764` and `2764_1`, read again with the
  probe as it is now: -2.2915247133493564, then -1.0774406980986058 three
  times, on both.

## Reproduce

Run from the repository root. The 16.1.2 oracle is preflighted by the scripts.
`classify.mjs` also needs the 16.1.1 attribution build's plugin directory
(`/tmp/ghl1611-carried`, wiped overnight) and exits 2 without it; rebuild it
with `GRAPHVIZ_BUILD=~/git/sseely/graphviz-carried/build sh
test/corpus/gen-headless-gvbindir.sh /tmp/ghl1611-carried`.

Gates 5 and 6 (bytediff, classify, the table):

```sh
W=$(cd "$TMPDIR" && pwd -P)/m301          # a real path: see .agent-notes/issue-300.md
git worktree add --detach "$W/base" 62434299
ln -s "$PWD/node_modules" "$W/base/node_modules"
(cd "$W/base" && npm run parser:regen && npm run build:js && cp dist/index.js "$W/base.mjs")
npm run build:js && cp dist/index.js "$W/head.mjs"
npx tsx test/tools/bytediff.ts "$W/base.mjs" "$W/head.mjs" \
  ~/git/knowvah/dot-engine/.claude/queue-smoke-ids.txt "$W/smoke.json"
H=plans/issue-301-conc-slope-fallback/harness
npx tsx $H/classify.mjs "$W/classify-head"
CLASSIFY_PORT_REPO="$W/base" npx tsx $H/classify.mjs "$W/classify-base"
node $H/survey-table.mjs "$W/classify-base" "$W/classify-head"
git worktree remove --force "$W/base"
```

The smoke list is an untracked file of the main checkout. When these runs were
made it held 49 ids (sha256 `07af3ba6a66a779dad5ea51ed49861ca82fb2ca5f2ce698be27a49b34fe24069`),
which with 8 engines and 5 formats gives the 1960 jobs:

```text
1514 1581 1767 1896 2184 2458 2521 2572 2592 2639 2643 2682 2683 graphs-b
graphs-b56 graphs-ctext graphs-fdp graphs-flatedge graphs-grdcluster
graphs-grdshapes graphs-p graphs-pack graphs-russian graphs-shapes
graphs-shells graphs-style graphs-url linux.x86-pack_neato1
linux.x86-pack_neato2 nshare-pack_neato1 nshare-pack_neato2
tree-doc-neato-G4_orig tree-doc-neato-inet tree-doc-neato-process
tree-graphs-directed-arr_none 1925 1328 705 graphs-nestedclust graphs-bad
graphs-b7 graphs-b145 2717 graphs-compound graphs-polypoly graphs-sides
regression_tests-shapes-reference-star tree-doc-dotguide-poly 2613
```

The reach scan ([reach-head.jsonl](reach-head.jsonl)), in a scratch copy of
the tree with the instrumentation applied. The first list is the 21 corpus
inputs, relative to the oracle's tests directory; the second is the 11
goldens, relative to the repository root:

```sh
R=$(cd "$TMPDIR" && pwd -P)/m301r
mkdir -p "$R/head" "$R/svg"
rsync -a --exclude .git --exclude node_modules --exclude dist ./ "$R/head/"
ln -s "$PWD/node_modules" "$R/head/node_modules"
P=plans/issue-301-conc-slope-fallback/harness/probe
(cd "$R/head" && git apply "$P/reach-instrument.patch")
scan() { "$R/head/node_modules/.bin/tsx" "$R/head/$P/reach.mts" "$1" "$R/svg/$(basename "$1").svg"; }
(cd ~/git/graphviz-16.1.2/tests && for f in 1367.dot 1436.dot 1453.dot 167.dot \
    2087.dot 2183.dot 2361.dot 2368.dot 2368_1.dot 2559.dot 2764.dot 2764_1.dot \
    2765.dot 2765_1.dot 2825.dot graphs/b135.gv graphs/b15.gv graphs/b56.gv \
    graphs/b62.gv graphs/b69.gv graphs/b71.gv; do scan "$f"; done) > "$R/reach-head.jsonl"
for n in concentrate-167.dot c90-cdt-concentrate-corridor.dot concentrate-2559.dot \
    concentrate-b135.gv dot-conc-samehead.dot dot-conc-headtail.dot \
    dot-gap-concentrate-html-ports.dot dot-gap-xlabel-headtail.dot \
    dot-pack-cluster-concentrate-edgelabel.dot dot-pack-cluster-concentrate.dot \
    dot-pack-concentrate.dot; do scan "test/golden/inputs/$n"; done >> "$R/reach-head.jsonl"
```

Native's `conc_slope` returns (the constants of
`src/layout/dot/conc-slope-2764.test.ts`), one input per run; the header of
`probe/conc-slope-trace.lldb` has the details:

```sh
for f in 2764.dot 2764_1.dot; do
  GVBINDIR=/tmp/ghl1612-carried lldb -b \
    -s plans/issue-301-conc-slope-fallback/harness/probe/conc-slope-trace.lldb \
    -- ~/git/sseely/graphviz-carried-1612/build/cmd/dot/dot \
    -Txdot -o /dev/null ~/git/graphviz-16.1.2/tests/$f
done
```
