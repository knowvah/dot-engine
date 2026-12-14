<!-- SPDX-License-Identifier: EPL-2.0 -->

# Results of gates 5 and 6

Commands, from the repository root, with the bundles of [method.md](../../method.md):

```sh
npx tsx test/tools/bytediff.ts <base>.mjs <head>.mjs queue-smoke-ids.txt gate5-bytediff.json
node plans/issue-336-fma-contraction/harness/compare.mjs <base>.mjs <head>.mjs \
  plans/issue-336-fma-contraction/harness/probe-jobs.txt > gate6-probes.txt   # and corpus-jobs.txt
```

`queue-smoke-ids.txt` is the queue's list, which is not in git: 49 ids, sha256
`07af3ba6a66a779dad5ea51ed49861ca82fb2ca5f2ce698be27a49b34fe24069`.

Base `74a68199`, head: the mission with the fixes of its code review (the commit that
holds this file). The run before the review gave the same counts but for the twopi rows.

## Gate 5: smoke bytediff

[gate5-bytediff.json](gate5-bytediff.json): 1960 renders, all identical, none capped.
Accepted-row changes: none. Toward-native changes: none. The formats print few
digits, so a change in the last bit seldom shows; the unit tests pin the raw values.

## Gate 6: targeted survey

[gate6-probes.txt](gate6-probes.txt): 39 probes in svg and xdot, every one equal to
native on the head. Three rows differ on the base (`wedged.gv`).

[gate6-corpus.txt](gate6-corpus.txt): 156 jobs in svg and xdot, up to six corpus
inputs for each of 17 attribute families. `lost=0` on every scored row, and no row has
more differing lines than on the base.

| Rows | Count |
|---|---|
| equal to native on the head | 275 |
| differ on the head, as many lines as on the base | 17 |
| differ on the head, half the lines of the base (twopi arrows family) | 8 |
| native wrote no drawing (`2619_1`, `2619_2`, `1323` with dot; `2821_1` without its image) | 10 |
| native varied between its two runs (`arrowsize` svg, `newarrows` xdot, twopi) | 2 |

`compare.mjs` exits 1 here because of those 10 native failures; read `lost=` instead.

`2821_1` run from its own directory: the same lines differ on base and head.

**The 17 rows that did not change:** `2783` and `honda-tokoro` (dot, `structural-match`
in `parity.json`), `2183` (sfdp, 0.01), `1323`, `ports` and `record_dot` (sfdp, layout
drift), `1367` and `1472` (bytes that are not valid UTF-8).

**The twopi arrows rows** are accepted rows (class A1). Native draws two of their edges
in two or three ways from run to run, so `lost=0` depends on the run: on a run that
draws `Z->I` straight, the base has that edge right and the head does not. Against the
drawing native makes most often, the head has one edge wrong where the base had two.
The cause is one `cos` value of V8, not a fused site. Numbers and the question for the
maintainer are in #391.
