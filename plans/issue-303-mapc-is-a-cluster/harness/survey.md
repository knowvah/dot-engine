# T3 survey: issue #303 (gates 5 and 6)

Base `fa414155` (bundle from a `$TMPDIR` worktree), head `6ba096e5` (T2).
Oracle: carried 16.1.2 `~/git/sseely/graphviz-carried-1612/build/cmd/dot/dot`,
`GVBINDIR=/tmp/ghl1612-carried-all`, cwd `~/git/graphviz-16.1.2/tests`;
`oraclePreflight(..., 'fdp')` passed before the draws. Load average 7.9 when
the native draws ran.

## Gate 5: smoke bytediff

`npx tsx test/tools/bytediff.ts base.mjs head.mjs queue-smoke-ids.txt` (49
ids, 8 engines, svg/xdot/json/plain/cmapx): 1960 jobs, 1956 identical,
4 diffs, 0 capped. Diffs: `2717|fdp|{svg,xdot,json,plain}`. Nothing else.

## Native `2717` draws (20 per format, `-Kfdp`)

| Format | Layout A (majority) | Layout B (minority) | Exit / stderr |
|---|---|---|---|
| xdot | 15 | 5 | 0 / empty |
| plain | 13 | 7 | 0 / empty |
| json | 18 | 2 | 0 / empty |
| svg | 17 | 3 | 0 / empty |
| dot | 15 | 5 | 0 / empty |
| cmapx | 20 (one output) | — | 0 / empty |

## Gate 6: how the ids were chosen

- Reach set: `reach-scan.mts` on the head (`reach-head.jsonl`) gives
  `changed = {2717}` (cluster `domestic_cats`), `guard = {graphs-b145,
  graphs-fdp}`, 994 scanned, the same three parse failures; byte-identical to
  `reach-base.jsonl`.
- Guard set: `graphs-b145`, `graphs-fdp` (cluster-edge endpoints mapped on
  both sides).
- #224's `2841` (quarantined, run through bytediff `--file`, fdp only).
- `cluster=true` ids with no edge to the cluster: `2854_1`, `2855`, `2475_2`.
  `2475_1` timed out at 120 s on the base (all six formats, both sides), so it
  is left out, as T3 allows.

Run: bytediff with `BD_FORMATS=svg,xdot,dot,plain,json,cmapx`, `<id> fdp`
(stdout and captured stderr compared byte for byte).

## Results

| Id | Format | Base == head (stdout+stderr) | Head vs native | Base vs native | Stderr equal |
|---|---|---|---|---|---|
| 2717 | xdot | n | equal (byte) to 15/20 draws (layout A) | equal to none | y (empty) |
| 2717 | plain | n | equal (byte) to 13/20 draws (layout A) | equal to none | y (empty) |
| 2717 | dot | n | equal (byte) to 15/20 draws (layout A) | equal to none | y (empty) |
| 2717 | json | n | equal (compareJson 0.01) to 18/20 draws (layout A) | equal to none (≥115 diffs) | y (empty) |
| 2717 | svg | n | equal (compareSvg deterministic) to 17/20 draws (layout A) | equal to none (≥6 diffs) | y (empty) |
| 2717 | cmapx | y | equal (empty `<map>`) | equal | y (empty) |
| graphs-b145 | all six | y | unchanged (base == head) | — | y |
| graphs-fdp | all six | y | unchanged (base == head) | — | y |
| 2841 | all six | y | unchanged (base == head) | — | y |
| 2854_1 | all six | y | unchanged (base == head) | — | y |
| 2855 | all six | y | unchanged (base == head) | — | y |
| 2475_2 | all six | y | unchanged (base == head) | — | y |
| 2475_1 | all six | capped (TIMEOUT 120 s both sides) | not run | — | — |

No output that equalled native on the base differs on the head. For the ids
other than `2717`, head vs native is base vs native by byte identity, so no
native comparison was needed to rule out a regression.
