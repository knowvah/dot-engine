# Gate 6: targeted survey for #204

## How the ids were chosen

The change runs in every dot layout: `removeAuxEdges` ends `dotPosition`. It
can only change output through a reader of `par`, or of a removed slack node's
`next`/`prev`, that planning missed. Clusters add the `ln`/`rn` slack nodes and
the cluster aux edges, so most of the reach set has clusters.

[reach-ids.txt](reach-ids.txt): from `test/corpus/corpus-manifest.json`,
`applicable` entries not in the smoke list, with source between 300 B and
40 kB. 30 are spread evenly by size across the 183 that contain
`subgraph cluster`, and 10 across the 370 that do not. Each runs on dot only.
Two extra inputs outside the corpus are the c100 and c400 prefixes of
`2475_1` (100 and 400 sibling clusters), the inputs #204 measured. Write them
(and c800, which `retained.mts` also ran on) with:

```
GV_TESTS=~/git/graphviz-16.1.2/tests \
  bash plans/issue-145-2475-heap/harness/prefix.sh $TMPDIR/i204 "100 400 800"
```

## Checks

| # | Command | Expected head |
|---|---|---|
| 1 | `BD_ENGINES=dot npx tsx test/tools/bytediff.ts $TMPDIR/i204-base.mjs $TMPDIR/i204-head.mjs plans/issue-204-ndpar-release/harness/reach-ids.txt $TMPDIR/i204-reach.json` | every job identical (40 ids × 5 formats = 200 jobs) |
| 2 | `BD_ENGINES=dot BD_FORMATS=svg,xdot npx tsx test/tools/bytediff.ts $TMPDIR/i204-base.mjs $TMPDIR/i204-head.mjs --file $TMPDIR/i204/c100.dot $TMPDIR/i204-c100.json` | 2/2 identical |
| 3 | the same with `--file $TMPDIR/i204/c400.dot` | 2/2 identical |
| 4 | `retained.mts` on c100 and c400, head | `nodesWithPar=0`, `linkedSlackNodes=0` (and, with the probe as the code review extended it, `lnrnWithPar=0`, `chainedSlackNodes=0`) |

Write the summary line of each check into `survey-head.txt`. A job capped on
either side (TIMEOUT, OOM, CRASH) is not identical: journal it, and re-run that
one job alone before treating it as a stop. Identical output means each row
keeps its standing against native, so no native comparison is needed.
