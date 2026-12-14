# Survey: issue #321

Diff lines against native (carried 16.1.3), base `ef7f70d1` -> expected head.
`compare.mjs` prints one row per input and format; `0` means equal. Planning's
rows: [results/probes-base.tsv](results/probes-base.tsv).

`json` is compared as sorted values, so 0 is expected there too. If a json row
stays above 0, show that the rest is json's own (same on base and head).

## Probes

| Probe | Task | Why | dot | svg | plain | json | cmapx | expected head |
|---|---|---|---|---|---|---|---|---|
| `circo-n09` | T4 | #284 | 7 | 14 | 7 | 58 | 0 | 0, err= |
| `dot-b01-lhead` | T5 | agnameof static buffer | 6 | 10 | 6 | 10 | 0 | 0, err= |
| `dot-b02-small` | T5 | agnameof static buffer | 2 | 2 | 2 | 2 | 0 | 0, err= |
| `dot-b03-htmlerr` | T5 | agnameof static buffer | 24 | 42 | 9 | 391 | 2 | native exits 1: stderr equals `native/dot-b03-htmlerr.err`, stdout not compared |
| `dot-b04-url` | T5 | agnameof static buffer | 26 | 38 | 14 | 132 | 2 | 0, err= |
| `dot-b05-graphlabel` | T5 | agnameof static buffer | 21 | 25 | 8 | 105 | 0 | 0, err= |
| `dot-b06-samerank` | T5 | agnameof static buffer | 2 | 4 | 2 | 8 | 0 | 0, err= |
| `dot-b07-clust` | T5 | agnameof static buffer | 0 | 0 | 0 | 0 | 0 | unchanged: the second warning is fillMap's key (AD-5) |
| `dot-c01-concat` | control | concat | 0 | 0 | 0 | 0 | 0 | 0, err= (control) |
| `dot-c02-html` | T2 | concat | 6 | 5 | 6 | 34 | 0 | 0, err= |
| `dot-c03-html2` | T2 | concat | 8 | 7 | 4 | 38 | 0 | 0, err= |
| `dot-c04-percent` | T2 | concat | 6 | 8 | 6 | 6 | 0 | 0, err= |
| `dot-c05-plain` | T2 | concat | 5 | 5 | 5 | 5 | 5 | native exits 1: stderr equals `native/dot-c05-plain.err`, stdout not compared |
| `dot-c06-keyconcat` | T2 | concat | 2 | 1 | 2 | 24 | 0 | 0, err= |
| `dot-g01-gname` | T5 | `\G` of a nameless graph | 15 | 19 | 8 | 103 | 0 | 0, err= |
| `dot-k01-edgekey` | T3 | #379 and edge ids | 5 | 13 | 5 | 135 | 0 | 0, err= |
| `dot-k02-ids` | T3 | #379 and edge ids | 0 | 0 | 0 | 5 | 0 | 0, err= |
| `dot-k03-repeat` | T3 | #379 and edge ids | 6 | 13 | 5 | 131 | 0 | 0, err= |
| `dot-k04-subg` | T3 | #379 and edge ids | 6 | 12 | 4 | 145 | 0 | 0, err= |
| `dot-k05-default` | T3 | #379 and edge ids | 5 | 0 | 0 | 3 | 0 | 0, err= |
| `dot-k06-strictkey` | T3 | #379 and edge ids | 3 | 4 | 2 | 10 | 0 | 0, err= |
| `dot-k07-strictkey2` | T3 | #379 and edge ids | 4 | 4 | 2 | 8 | 0 | 0, err= |
| `dot-k08-strictundir` | T3 | #379 and edge ids | 6 | 6 | 3 | 61 | 0 | 0, err= |
| `dot-k09-undir` | T3 | #379 and edge ids | 15 | 26 | 11 | 134 | 0 | 0, err= |
| `dot-k10-empty` | T3 | #379 and edge ids | 3 | 9 | 3 | 101 | 0 | 0, err= |
| `dot-k11-html` | T3 | #379 and edge ids | 0 | 0 | 0 | 4 | 0 | 0, err= |
| `dot-k12-two` | T3 | #379 and edge ids | 6 | 15 | 5 | 137 | 0 | 0, err= |
| `dot-k13-fan` | T3 | #379 and edge ids | 17 | 29 | 13 | 216 | 0 | 0, err= |
| `dot-k14-nodekey` | control | #379 and edge ids | 0 | 0 | 0 | 0 | 0 | 0, err= (control) |
| `dot-k15-label` | T3 | #379 and edge ids | 0 | 0 | 0 | 2 | 0 | 0, err= |
| `dot-k16-strictfan` | T3 | #379 and edge ids | 4 | 4 | 2 | 14 | 0 | 0, err= |
| `dot-k17-subgkeep` | T3 | #379 and edge ids | 8 | 13 | 5 | 145 | 0 | 0, err= |
| `dot-k18-strictsubg` | control | #379 and edge ids | 0 | 0 | 0 | 0 | 0 | 0, err= (control) |
| `dot-k19-jsonkey` | T3 | #379 and edge ids | 0 | 0 | 0 | 3 | 0 | 0, err= |
| `dot-k20-local` | T3 | #379 and edge ids | 6 | 6 | 3 | 59 | 0 | 0, err= |
| `dot-k21-strictsubkey` | T3 | #379 and edge ids | 8 | 9 | 3 | 110 | 0 | 0, err= |
| `dot-l01-nodelist` | T2 | node list | 20 | 29 | 10 | 189 | 7 | 0, err= |
| `dot-l02-edgelist` | T2 | node list | 29 | 54 | 15 | 507 | 7 | 0, err= |
| `dot-l03-ports` | T2 | node list | 38 | 84 | 21 | 951 | 7 | 0, err= |
| `dot-l04-dup` | T2 | node list | 24 | 59 | 16 | 615 | 7 | 0, err= |
| `dot-l05-subg` | T2 | node list | 37 | 73 | 18 | 678 | 7 | 0, err= |
| `dot-l06-trail` | T2 | node list | 5 | 5 | 5 | 5 | 5 | native exits 1: stderr equals `native/dot-l06-trail.err`, stdout not compared |
| `dot-l07-mixed` | T2 | node list | 5 | 5 | 5 | 5 | 5 | native exits 1: stderr equals `native/dot-l07-mixed.err`, stdout not compared |
| `dot-l08-percent` | T2 | node list | 28 | 54 | 15 | 546 | 7 | 0, err= |
| `dot-l09-strict` | T2 | node list | 22 | 39 | 12 | 325 | 7 | 0, err= |
| `dot-l10-html` | T2 | node list | 57 | 92 | 21 | 1109 | 7 | 0, err= |
| `dot-n01-repro` | T4 | #284 | 4 | 6 | 4 | 6 | 0 | 0, err= |
| `dot-n02-reuse` | T4 | #284 | 16 | 22 | 12 | 38 | 0 | 0, err= |
| `dot-n03-anonroot` | T4 | #284 | 10 | 16 | 10 | 14 | 0 | 0, err= |
| `dot-n04-kinds` | T4 | #284 | 4 | 6 | 4 | 9 | 0 | 0, err= |
| `dot-n05-label` | T4 | #284 | 10 | 16 | 8 | 24 | 0 | 0, err= |
| `dot-n06-strict` | T4 | #284 | 4 | 6 | 4 | 6 | 0 | 0, err= |
| `dot-n07-percent` | T4 | #284 | 16 | 24 | 10 | 58 | 0 | 0, err= |
| `dot-n08-newrank` | T4 | #284 | 12 | 18 | 12 | 12 | 0 | 0, err= |
| `dot-p01-strictswap` | T3 | newedge port swap | 6 | 12 | 6 | 26 | 0 | 0, err= |
| `dot-p02-strictport` | control | newedge port swap | 0 | 0 | 0 | 0 | 0 | 0, err= (control) |
| `dot-p03-noport` | control | newedge port swap | 0 | 0 | 0 | 0 | 0 | 0, err= (control) |
| `dot-p04-loop` | control | newedge port swap | 0 | 0 | 0 | 0 | 0 | 0, err= (control) |
| `dot-s01-subgattr` | control | statements | 0 | 0 | 0 | 0 | 0 | 0, err= (control) |
| `dot-s02-subgattr2` | control | statements | 0 | 0 | 0 | 0 | 0 | 0, err= (control) |
| `dot-s03-macro` | T2 | statements | 0 | 0 | 0 | 0 | 0 | 0, err= |
| `dot-s04-nodeport` | control | statements | 0 | 0 | 0 | 0 | 0 | 0, err= (control) |
| `dot-s05-reopen` | control | statements | 0 | 0 | 0 | 0 | 0 | 0, err= (control) |
| `dot-s06-empty` | T2 | statements | 4 | 8 | 2 | 42 | 2 | unchanged: `parse("")` returns an empty graph (AD-7) |
| `dot-s07-emptysub` | control | statements | 0 | 0 | 0 | 0 | 0 | 0, err= (control) |
| `dot-s08-aftererr` | T2 | statements | 5 | 5 | 5 | 5 | 5 | native exits 1: stderr equals `native/dot-s08-aftererr.err`, stdout not compared |
| `dot-s09-junk` | control | statements | 0 | 0 | 0 | 0 | 0 | 0, err= (control) |
| `dot-s10-strictself` | control | statements | 0 | 0 | 0 | 0 | 0 | 0, err= (control) |
| `dot-s11-chain` | control | statements | 0 | 0 | 0 | 0 | 0 | 0, err= (control) |
| `dot-s12-subghtml` | T2 | statements | 2 | 0 | 0 | 0 | 0 | 0, err= |
| `fdp-l11` | T2 | node list | 36 | 72 | 19 | 568 | 7 | 0, err= |
| `fdp-n09` | T4 | #284 | 17 | 34 | 13 | 126 | 0 | 0, err= |
| `neato-b08-pos` | T5 | agnameof static buffer | 8 | 12 | 8 | 10 | 0 | 0, err= |
| `neato-n09` | T4 | #284 | 7 | 14 | 7 | 58 | 0 | 0, err= |
| `osage-l11` | T2 | node list | 36 | 72 | 19 | 568 | 7 | 0, err= |

The harness gives the port no file name, so on a syntax error native's
`<file>: ` prefix is the one accepted difference; `recapture.sh` strips it.

## Probes added while executing

| Probe | Task | Why | dot | svg | plain | json | cmapx | expected head |
|---|---|---|---|---|---|---|---|---|
| `dot-b09-packclust` | T5 | agnameof static buffer | 0 | 0 | 0 | 0 | 0 | 0, err= |
| `dot-b10-stricte` | T5 | `\E` in a strict digraph prints `->` | 2 | 6 | 2 | 8 | 4 | 0, err= |
| `dot-b11-clustlabel` | T5 | agnameof static buffer | 8 | 16 | 6 | 24 | 0 | 0; err= except plain and cmapx, where native also prints the color warning of `emit.c:multicolor` (#319, same on a graph of plain names) |
| `dot-k22-jsonorder` | T7 | json pairs edges by written order | 0 | 0 | 0 | 8 | 0 | 0, err= |
| `dot-k23-jsonstrict` | T7 | json pairs edges by written order | 5 | 6 | 3 | 56 | 0 | 0, err= |
| `dot-k24-lasttouch` | T7 | strict keyless lookup: splay tree | 9 | 9 | 3 | 105 | 0 | 0, err= |
| `dot-k25-lastundir` | T7 | strict keyless lookup: splay tree | 13 | 24 | 11 | 102 | 0 | 0, err= |
| `dot-k26-treeloop` | T7 | strict keyless lookup: splay tree | 13 | 22 | 11 | 73 | 0 | 0, err= |
| `dot-k27-treesub` | T7 | strict keyless lookup: splay tree | 17 | 28 | 13 | 114 | 0 | 0, err= |
| `dot-k28-treetail` | T7 | strict keyless lookup: splay tree | 19 | 38 | 19 | 159 | 0 | 0, err= |
| `dot-p05-htmlport` | T3 | html port keeps its mark | 16 | 38 | 14 | 116 | 0 | 0, err= |
| `dot-p06-emptyport` | T3 | empty port is a port | 5 | 12 | 4 | 90 | 0 | 0, err= |
| `dot-p07-portname` | T3 | a port declares its name | 2 | 0 | 0 | 1 | 0 | 0, err= |

Head rows: [results/probes-head.tsv](results/probes-head.tsv), 440 rows. Every probe
meets its expected value. A probe native rejects (exit 1) still shows a difference
there: stdout is the port's exception text, and stderr lacks the `<file>: ` prefix.

## Nesting

`{` nested 2499 deep or less: native accepts it. At 4998 bison stops first
(`memory exhausted`), so `opensubg`'s own message is never printed. The port
throws a raw `RangeError` at 1000 (builder recursion) and a `ParseError` at
2499 (parser recursion). Expected head: at any depth a graph, or `ParseError`
`GENERIC_ERROR`; which one depends on the size of the platform's stack.

## API (#286)

[api/api-names.c](api/api-names.c), built by [api/run.sh](api/run.sh) against
the carried libraries. Native output is in `api/*.out` and `api/api-names.dot.err`:

- `dttree-shape.out`: the tree `dttree` leaves after a search, for `splay-search.test.ts`.
- `%a`, `%b`, `%x`, `%k` keep their names; nameless objects print `%<id>`.
- Only the two nameless clusters collide: one warning, `%7`.
- An edge's `%k` prints as `key="%k"`; a `%` subgraph prints as `{`.

## Reach set

[reach.mjs](reach.mjs) parsed every `.gv` and `.dot` under the 16.1.3 `tests/`
with the base bundle: [reach.tsv](reach.tsv), 9 rows.

| Input | Reason | Native | Expected head |
|---|---|---|---|
| `1676.dot` | node list in fuzz input | one graph, then exit 1 on a second | quarantined (`malformed`); report what changes |
| `1494.dot` | node list in fuzz input | exit 1 | quarantined (`malformed`); report what changes |
| `1411.dot`, `imagepath_test/base.gv`, `share/b545.gv` | parse error | exit 1, the same error | unchanged |
| `1864`, `2064`, `2475_1`, `2593` | over 4 MB, not parsed | no `key=`, no `"%`  in the text | unchanged |

No admitted corpus input has a `%` name, an edge key or a node list, which is
why these defects never showed there. The probes and the fuzz run carry this
mission; the smoke bytediff must show no change at all.
