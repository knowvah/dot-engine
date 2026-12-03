# T3 survey: gate 5 and gate 6 (2026-12-02)

Base `29eaef01`, head `5e007a8d` (T2's commit, the last to touch `src/`; reachable through the local tag
`issue-302/pre-squash` after the squash, which is not pushed. The squashed
commit's `src/` equalled it until the review amendment, which changed comments
and the neato failure tests' spelling, not results; see the review row of
[../decision-journal.md](../decision-journal.md)).

Oracle: native 16.1.2 carried,
`~/git/sseely/graphviz-carried-1612/build/cmd/dot/dot`,
`GVBINDIR=/tmp/ghl1612-carried`; `oraclePreflight` passed for `dot` and for
`neato` (`/tmp/ghl1612-carried-all`) before the runs. Load average before the
native runs was 3.3 to 9.9 (limit 12).

## Gate 5: smoke bytediff

`npx tsx test/tools/bytediff.ts base.mjs head.mjs
~/git/knowvah/dot-engine/.claude/queue-smoke-ids.txt smoke.json` (49 ids, all
eight engines, svg, xdot, json, plain, cmapx):

**jobs 1960: identical 1960, diffs 0, capped 0.** No changed output, so there
are no accepted-row changes and no toward-native changes to list.

The smoke list does not hold `2746`, so this result alone does not show that
the two bundles differ. Their sha256 do (base `fb7e4f07e2c3…`, head
`98d3273cfa1c…`), and the `2746` rows below are where they differ.

## Gate 6: the reach set

How the ids were chosen. The change alters behaviour only where
(i) `reallyRoute` sees `maxi < 0` (it now returns `false`, and `routeSpline`
`[]`, where the base threw), or (ii) neato's `installSpline` gets no points
from `tryRouteSpline`, which happens on (i) or when the port-only catch
around `routeSpline` fires (it now prints `makeSpline: failed…` and installs
nothing, where the base installed a straight edge). `routeMember`'s catch
(multispline) is counted too, though its behaviour did not change. Every
other path returns the base's value. So the reach set is the inputs that
count a `hit` (`maxi < 0`) or a `caught` (either neato catch).

Scan: `probe/reach-pool.mjs` with a scratch bundle of the head carrying the
three counters of `probe/reach-instrument.md` (a detached worktree under
`$TMPDIR`, never committed; `2746`/`dot` gave `hit = 1` first, so the counters
are live). Ids: planning's `probe/ids.json`, the 980 applicable manifest ids
whose native time is at most 3 s. Engines: dot, neato, fdp, sfdp, circo, twopi,
as planning, plus osage (it routes through neato's `splineEdges` too).
20 s per render, then the timeouts alone at 180 s.

**Result: one reach, `2746` on `dot` (`hit = 1`). `caught = 0` on every
render.** That is planning's set (stop 5 does not apply), and AD-4's count
stays 0.

| engine | finished | hit | caught | threw | still over 180 s |
|---|---|---|---|---|---|
| dot | 969 | `2746` | 0 | 6: `1411`, `imagepath_test-base`, `share-b545` (parse errors); `1783` (weight); `2761`, `2761_1` (#235) | `1864`, `2064`, `2593`, `2834`, `tree-share-examples-4elt` |
| neato | 970 | none | 0 | 7 (parse errors; `2781`, `2781_1`, `2783`, `2784`: `Map maximum size exceeded`) | `1864`, `2064`, `2593` |
| fdp | 967 | none | 0 | 9 | `1864`, `2064`, `2593`, `2834` |
| sfdp | 972 | none | 0 | 7 | `2593` |
| circo | 967 | none | 0 | 8 | `1864`, `2064`, `2593`, `2834`, `graphs-b103` |
| twopi | 970 | none | 0 | 7 | `1864`, `2064`, `2593` |
| osage | 974 | none | 0 | 3 (parse errors) | not re-run: `1864`, `2593`, `tree-share-examples-4elt` timed out at 20 s |

"finished" counts renders that returned a document. On `dot` it is one more
than planning's 968 and "threw" one fewer: `2746` no longer throws. 36 renders
timed out at 20 s on the six planned engines; 15 finished at 180 s, all with
`hit = 0`, `caught = 0`; the 21 left are the same 21 as planning's, unscanned,
not unreached. With osage's three renders that were not re-run, 24 renders on
the seven engines are unscanned. The rows that are not plain zeros (hits, throws, timeouts and
every re-run) are in [reach-head.jsonl](reach-head.jsonl).

The neato `makeSpline` change therefore moves no corpus output: it is covered
by `src/layout/neato/splines-makespline-fail.test.ts`, whose expectations are
native's under fault injection ([t2/](t2/)).

## Gate 6: `2746` on `dot`, base and head against native

`survey-2746.mjs` renders native, the base (a scratch worktree at `29eaef01`)
and the head through the corpus workers (`test/corpus/render-one*.ts`), cwd
the 16.1.2 tests dir: [survey-2746.json](survey-2746.json). Native is a
[16.1.2 render skip](../../../docs/known-divergences.md#render-skip-16-1-2)
on every format (exit 1, 0 bytes), so there is no document for the walkers'
comparators and no diff-line count; what is compared is stderr and whether the
port answers.

Native stderr, every format:

```
Warning: syntax ambiguity - badly delimited number '300800000000000000000000000l' in line 1 of 2746.dot splits into two tokens
Error: in routesplines, Proutespline failed
Error: lost 00 1 edge
```

| id | engine | format | native 16.1.2 | base | head | stderr equals native (base → head) |
|---|---|---|---|---|---|---|
| `2746` | dot | svg | exit 1, no document | throws `Cannot read properties of undefined (reading 'x')` | renders, 1525 bytes (#299 ruling) | n → y |
| `2746` | dot | xdot | exit 1, no document | throws (same) | renders, 1022 bytes (#299 ruling) | n → y |
| `2746` | dot | `-Tdot` | exit 1, no document | throws (same) | renders, 359 bytes (#299 ruling) | n → y |
| `2746` | dot | plain | exit 1, no document | throws (same) | renders, 266 bytes (#299 ruling) | n → y |
| `2746` | dot | json | exit 1, no document | throws (same) | renders, 3224 bytes (#299 ruling) | n → y |
| `2746` | dot | cmapx | exit 1, no document | throws (same) | renders, 63 bytes (#299 ruling) | n → y |

The stderr comparison takes the input's name out of the lexer warning (native
names the file, the port says `input`). The map worker renders cmapx and then
imap in one process, so its stderr is native's three lines twice; the script
expects that. On the base the port printed only the warning before it threw.

No format was conformant on the base (each was a throw), so none is lost, and
no diverged row grows: the verdict on every format moves from a port error to
an oracle error with matching stderr, which is what #299's ruling asks of a
native render skip.

## Reproduce

```
# bundles
git worktree add --detach $TMPDIR/m302/base 29eaef01   # + node_modules symlink, npm run parser:regen
npm run build:js && cp dist/index.js $TMPDIR/m302/{base,head}.mjs   # in each tree
npx tsx test/tools/bytediff.ts base.mjs head.mjs ~/git/knowvah/dot-engine/.claude/queue-smoke-ids.txt smoke.json
# reach (scratch tree with probe/reach-instrument.md's counters)
npx esbuild src/index.ts --bundle --format=esm --outfile=inst-head.mjs
node probe/reach-pool.mjs inst-head.mjs probe/ids.json ~/git/graphviz-16.1.2/tests <outdir> 5 20000 dot neato fdp sfdp circo twopi
# 2746
node plans/issue-302-routespline-fail/harness/survey-2746.mjs <baseRepo> <headRepo> <outDir>
```
