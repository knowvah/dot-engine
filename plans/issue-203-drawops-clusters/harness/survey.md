# Gate 6: targeted survey for #203

Run from the repo root after `uptime` ≤ 12. No fresh native run is needed: the
native xdot is committed (see "Native fixtures" below).

| # | Check | Command | Base | Expected head |
|---|---|---|---|---|
| 1 | probes, 6 inputs × 6 engines, getDrawOps vs native xdot | `bash plans/issue-203-drawops-clusters/harness/compare-drawops.sh $TMPDIR/c203-head.mjs > plans/issue-203-drawops-clusters/harness/results-head.txt` | planning's four probes: 8/24 SAME ([results-base.txt](results-base.txt)), only circo/twopi. The two review probes: 8/12 SAME (c203-plain on all six engines, c203-plaininside on circo and twopi) | `SAME 36/36` |
| 2 | corpus reach, 32 jobs (8 ids × dot, fdp, osage, neato) | `bash plans/issue-203-drawops-clusters/harness/survey-drawops.sh $TMPDIR/c203-head.mjs > plans/issue-203-drawops-clusters/harness/survey-head.txt` | 0/32 SAME ([survey-base.txt](survey-base.txt)) | `SAME 32/32` |
| 3 | the same two runs on `$TMPDIR/c203-base.mjs` | as above, with the base bundle, output to `$TMPDIR` | — | the first 24 lines equal `results-base.txt`'s first 24 (planning's four probes sort before the two review probes), and the survey output equals `survey-base.txt` (the harness itself did not drift) |

Both scripts exit 0 only when every job is SAME, so the base runs exit 1. A
DIFF also prints its first difference on stderr, and a job whose scripts fail
is `ERROR`, not `DIFF`.

Bundles (the commands of gate 5, [T3](../batch-2/T3-verify-squash.md#gate-5)):

```sh
# head: the working tree
npx esbuild src/index.ts --bundle --format=esm --outfile=$TMPDIR/c203-head.mjs
# base: c9085675, plus the generated parser (untracked; the grammar is unchanged)
mkdir -p $TMPDIR/c203-base-src
git archive c9085675af6ef94df06cd2bc46d45f96d2f2fdf7 | tar -x -C $TMPDIR/c203-base-src
cp src/parser/dot.js $TMPDIR/c203-base-src/src/parser/dot.js
npx esbuild $TMPDIR/c203-base-src/src/index.ts --bundle --format=esm \
  --outfile=$TMPDIR/c203-base.mjs
```

Each row's `expected=` count is the number of ops read from native's text.
`got=` is getDrawOps' count. On the base, every DIFF has `got` short by the
ops of each drawn cluster: 2 for an unfilled frame (`c`, `p`) or 3 for a filled
one (`c`, `C`, `P`), plus 3 for a label (`F`, `c`, `T`).

How the expected stream is built ([expected-ops.mts](expected-ops.mts)): the
draw attributes of every `graph [...]` statement in the native text, in text
order, with no inheritance. Then the nodes and edges as the port's parser
reads them from the same text, the part `getDrawOps` already did and that
does not change.

Probe inputs (`probes/*.gv`):

| Probe | What it exercises |
|---|---|
| c203-issue | the issue's repro: one cluster, one node |
| c203-nested | a non-cluster `subgraph s` holding `cluster_a ⊃ cluster_b`, plus `cluster_c`, graph label. neato draws only `cluster_c` |
| c203-filled | `style=filled; fillcolor; color; label` on the cluster (fill ops) |
| c203-clusterattr | `cluster_x [cluster=false]` and `plain [cluster=true]`: native draws both |
| c203-plain | review probe: a non-cluster `subgraph s` alone. No engine writes draw attributes for it |
| c203-plaininside | review probe: a non-cluster `subgraph t` inside a drawn `cluster_o` with a label. `t` inherits the cluster's `_draw_` and `_ldraw_` on the re-parse and must not repeat them. circo and twopi draw nothing for the cluster |

The port's `-Txdot` was byte-equal to native on all 24 probe jobs at planning.
(The two review probes were not checked for that; their getDrawOps streams
equal native's.)

## Native fixtures

`native/<probe>.<engine>.xdot` (36 files) and `native-reach/<id>.<engine>.xdot`
(32 files) are the carried graphviz 16.1.2 oracle's `-Txdot` output
(`dot -V`: `16.1.2 (20261121.0218)`), captured on 2026-11-30: planning's four
probes and the reach jobs at planning, the two review probes during the code
review. The binary and plugin directories are `ORACLE_DOT_BIN`,
`ORACLE_GVBINDIR` (dot) and `ORACLE_GVBINDIR_ALL` (every other engine) in
`test/corpus/oracle-paths.mjs`. To capture a fixture again, or one for a new
probe:

```sh
DOT=$HOME/git/sseely/graphviz-carried-1612/build/cmd/dot/dot
H=plans/issue-203-drawops-clusters/harness
ls /tmp/ghl1612-carried/config8 /tmp/ghl1612-carried-all/config8  # preflight
for f in $H/probes/*.gv; do
  b=$(basename $f .gv)
  for e in dot neato fdp osage circo twopi; do
    if [ $e = dot ]; then d=/tmp/ghl1612-carried; else d=/tmp/ghl1612-carried-all; fi
    GVBINDIR=$d $DOT -K$e -Txdot $f > $H/native/$b.$e.xdot
  done
done
```

A missing `config8` is fixed with `GVBINDIR=<dir> $DOT -c`. For a reach job,
the input is `$HOME/git/graphviz-16.1.2/tests/<path>` (third column of
`reach-jobs.txt`) and the output `native-reach/<id>.<engine>.xdot`. The review
ran this loop over planning's four probes and got all 24 files back byte for
byte.
