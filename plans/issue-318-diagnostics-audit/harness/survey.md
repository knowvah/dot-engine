# Survey: issue #318

Base `6d396ef8`, carried 16.1.2 oracle, `-Tdot`. Produced by [compare.mjs](compare.mjs);
raw TSVs in [results/](results/). Native stderr of each probe: [native/](native/).

## How the rows were chosen

- **Probes** ([probes/](probes/)): one per child repro and per in-scope C site a
  native run reaches (`<engine>-c<issue>-…` for children, `<engine>-s<line>-…` for
  sibling sites). Sites no probe reaches natively are listed in the task specs
  with their verdict.
- **Corpus** (`reach-<engine>.txt`): native stderr of all 994 applicable corpus ids
  on dot, fdp, neato, osage and sfdp (30 s cap; 60 timeouts excluded), filtered by
  [scope-regex.txt](scope-regex.txt), the in-scope sites' texts. 140 rows.

## Expected head values (gate 6)

- Every probe: `err=` (head stderr equals native), and the head `out` column
  equals the base's (stdout unchanged).
- Every corpus row: `scope=` (the in-scope lines equal native's, in order) and
  `out` equal to the base's. The whole-stderr column may stay `err≠` (deferred
  diagnostics, image warnings, pathplan lines). Rows with native `exit1` are the
  #299 render-skip: native stdout is empty, so `out≠` there is expected.

## Probes (base)

| probe | engine | native | base out | base err | native stderr | expected head |
|---|---|---|---|---|---|---|
| `dot-c216-headport` | dot | ok | out= | err≠ | `Warning: node b, port b unrecognized` | out= err= |
| `dot-c216-port-unrec` | dot | ok | out= | err≠ | `Warning: node a, port foo unrecognized` | out= err= |
| `dot-c216-record-port0` | dot | ok | out= | err≠ | `Warning: node a, port 0 unrecognized / Warning: node b, port 0 unrecognized` | out= err= |
| `dot-c217-head-inside-tail` | dot | ok | out= | err≠ | `Warning: a -> b: head is inside tail cluster cluster_x` | out= err= |
| `dot-c217-head-not-inside` | dot | ok | out= | err≠ | `Warning: a -> b: head not inside head cluster cluster_x` | out= err= |
| `dot-c217-tail-inside-head` | dot | ok | out= | err≠ | `Warning: a -> b: tail is inside head cluster cluster_x` | out= err= |
| `dot-c217-tail-not-inside` | dot | ok | out= | err≠ | `Warning: b -> a: tail not inside tail cluster cluster_x` | out= err= |
| `dot-c225-anon-rankset` | dot | ok | out= | err≠ | `Warning: x was already in a rankset, deleted from cluster %1` | out= err= |
| `dot-c243-xlabel-nopos` | dot | ok | out= | err≠ | `Warning: no position for edge with head label hl` | out= err= |
| `dot-c246-ortho-label` | dot | ok | out= | err≠ | `Warning: Orthogonal edges do not currently handle edge labels. Try using xlabels.` | out= err= |
| `dot-c269-bad-record` | dot | exit1 | out≠ | err≠ | `Error: bad label format {a\|b` | out≠ err= |
| `dot-c285-cluster-not-found` | dot | ok | out= | err≠ | `Warning: cluster named cluster_zz not found` | out= err= |
| `dot-c285-ltail-not-found` | dot | ok | out= | err≠ | `Warning: cluster named cluster_zz not found` | out= err= |
| `dot-s2117-too-small` | dot | ok | out= | err≠ | `Warning: node 'a', graph '%1' size too small for label` | out= err= |
| `dot-s2894-html-compass` | dot | ok | out= | err≠ | `Warning: node a, port p, unrecognized compass point 'zz' - ignored` | out= err= |
| `dot-s3747-record-compass` | dot | ok | out= | err≠ | `Warning: node a, port p, unrecognized compass point 'zz' - ignored` | out= err= |
| `fdp-c255-cycle` | fdp | ok | out≠ | err≠ | `Warning: cluster cycle cluster_a -- cluster_a not supported` | out≠ err= |
| `fdp-c255-head-cl-in-tail-cl` | fdp | SIGSEGV | out≠ | err≠ | `Warning: head cluster cluster_b inside tail cluster cluster_a` | out≠ err= |
| `fdp-c255-head-node-in-tail` | fdp | ok | out≠ | err≠ | `Warning: head node a inside tail cluster cluster_a` | out≠ err= |
| `fdp-c255-mapc` | fdp | ok | out≠ | err≠ | `Warning: tail node a inside head cluster g` | out≠ err= |
| `fdp-c255-tail-cl-in-head-cl` | fdp | SIGSEGV | out≠ | err≠ | `Warning: tail cluster cluster_b inside head cluster cluster_a` | out≠ err= |
| `fdp-c255-tail-node-in-head` | fdp | ok | out= | err≠ | `Warning: Two clusters named cluster_x - the second will be ignored / Warning: tail node a inside head cluster cluster_x` | out= err= |
| `fdp-c256-noncomparable` | fdp | exit1 | out≠ | err≠ | `Error: node "n" is contained in two non-comparable clusters "cluster_b" and "cluster_a"` | out≠ err= |
| `fdp-s325-coords` | fdp | ok | out= | err≠ | `Warning: graph cluster_a, coord 1,x, expected four doubles` | out= err= |
| `neato-c243-label-nopos` | neato | ok | out= | err≠ | `Warning: no position for edge with label el` | out= err= |
| `neato-c270-bad-pos` | neato | exit1 | out≠ | err≠ | `Error: node a, position 1,x, expected two doubles` | out≠ err= |
| `osage-c245-arrows` | osage | ok | out= | err≠ | `Warning: some nodes with margin (3.20,3.20) touch - falling back to straight line edges` | out= err= |
| `sfdp-c245-2183` | sfdp | ok | out≠ | err≠ | `Warning: the bounding boxes of some nodes touch - falling back to straight line edges` | out≠ err= |

Added by the #318 code review (head `err=` on all four, journal T9):

| probe | engine | native | base out | base err | native stderr | expected head |
|---|---|---|---|---|---|---|
| `dot-c285-two-not-found` | dot | ok | out= | err≠ | `Warning: cluster named cluster_yy not found / Warning: cluster named cluster_zz not found` | out= err= |
| `dot-c318-splines-constructor` | dot | ok | out≠ | err≠ | `Warning: Unknown "splines" value: "constructor" - ignored` | out= err= |
| `dot-s2117-too-small-named` | dot | ok | out= | err≠ | `Warning: node 'a', graph 'G' size too small for label` | out= err= |
| `neato-c245-margin-round` | neato | ok | out= | err≠ | `Warning: some nodes with margin (3.12,7.00) touch - falling back to straight line edges` | out= err= |

Native SIGSEGV on the two nested-cluster fdp probes happens after the warning
(a known fdp crash, see T5); `fdp-c255-cycle`, `-head-node-in-tail`, `-mapc`
and `sfdp-c245-2183` stdout differ on the base for reasons outside this mission.

## Corpus (base)

| engine | rows | native exit1 | base out= | base scope= | expected head |
|---|---|---|---|---|---|
| dot | 26 | 11 | 15 | 3 | every row scope=, out as base |
| fdp | 20 | 6 | 14 | 0 | every row scope=, out as base |
| neato | 32 | 3 | 29 | 0 | every row scope=, out as base |
| osage | 42 | 3 | 39 | 0 | every row scope=, out as base |
| sfdp | 20 | 1 | 7 | 0 | every row scope=, out as base |

Already `scope=` on the base (named graphs in the rankset warning): `1308`,
`2521`, `2825` (dot).

Per site (ids whose native stderr carries the site's text):


| site | ids |
|---|---|
| mincross.c | dot 4: 1221, 1581, 2761, 2761_1 |
| cluster.c:mark_clusters | dot 11: 1308, 1514, 1581, 2521, 2759, 2759_1, 2761, 2761_1, 2762, 2762_1, 2825 |
| ns.c | dot 7: 1213-1, 1213-2, 1328, 1939, 2471, 2745, 2796 |
| shapes.c:unrecognized | dot 4: 2764, 2764_1, 2765, graphs-b145; fdp 4: 2764, 2764_1, 2765, graphs-b145; neato 4: 2764, 2764_1, 2765, graphs-b145; osage 4: 2764, 2764_1, 2765, graphs-b145; sfdp 4: 2764, 2764_1, 2765, graphs-b145 |
| ortho.c:orthoEdges | dot 2: 2183, 56 |
| compound.c | dot 1: graphs-b145 |
| shapes.c:poly_init | dot 1: tree-doc-infosrc-fixed; fdp 1: tree-doc-infosrc-fixed; neato 1: tree-doc-infosrc-fixed; osage 1: tree-doc-infosrc-fixed; sfdp 1: tree-doc-infosrc-fixed |
| neatosplines.c:spline_edges_ | fdp 7: 1879, 2168_5, linux.x86-neatosplines_neato, linux.x86-neatosplines_neato1, nshare-dotsplines_dot1, nshare-neatosplines_neato, nshare-neatosplines_neato1; neato 24: 1447, 1447_1, 1658, 1856, 1879, 1880, 2082, 2168, 2168_2, 2168_4, 2361, 241_1, 2470, 2471, 2619_1, 2619_2, 2620, 56, linux.x86-dotsplines_dot1, linux.x86-neatosplines_neato, linux.x86-neatosplines_neato1, nshare-dotsplines_dot1, nshare-neatosplines_neato, nshare-neatosplines_neato1; osage 34: 1658, 1879, 2168, 2168_1, 2168_2, 2168_3, 2168_4, 2168_5, 241_0, 241_1, 2470, 2471, 2556, 2619_1, 2619_2, 2620, 2784, 42, graphs-arrows, graphs-arrowsize, graphs-newarrows, linux.x86-arrows_dot, linux.x86-dotsplines_dot1, linux.x86-neatosplines_neato, linux.x86-neatosplines_neato1, macosx-arrows_dot, nshare-arrows_dot, nshare-dotsplines_dot1, nshare-neatosplines_neato, nshare-neatosplines_neato1, share-newarrows, tree-graphs-directed-oldarrows, tree-graphs-undirected-ngk10_4, windows-newarrows; sfdp 12: 1447, 1447_1, 1879, 1880, 2183, 2470, 2471, 2620, linux.x86-dotsplines_dot1, nshare-dotsplines_dot1, nshare-neatosplines_neato, nshare-neatosplines_neato1 |
| fdp layout.c | fdp 5: 1221, 1332, 1767, 2721, graphs-b53 |
| postproc.c:addXLabels | fdp 3: 1367, 2368, 2368_1; neato 3: 1367, 2368, 2368_1; osage 3: 1367, 2368, 2368_1; sfdp 3: 1367, 2368, 2368_1 |

`utils.c:checkCompound`: no corpus id reaches it natively; the `fdp-c255-*`
probes are its only witnesses.

## Reach of deferred sites

Of the sites in the README's remaining groups, the native scan above shows
corpus reach only for `htmllex.c:error_context` (`2516`, all five engines) and
`dotsplines.c:1148`'s AGPREV edge dump (`1323`, `1323_1`, `graphs-b15`, dot).
twopi and circo were not scanned (`twopiinit.c` sites).

## Known exceptions to the expected head values

Checked at planning by diffing each corpus row's scoped base stderr against
native's: every difference is a missing in-scope line or #225's empty graph
name, except these two.

| row | base | expected head | why |
|---|---|---|---|
| `1879` fdp | port throws `UNSUPPORTED_FEATURE` (`splines=compound`, `src/layout/fdp/index.ts:90`) before `spline_edges_` | `scope≠`, unchanged from the base | compoundEdges is not ported (registry verdict `not needed` for `clusteredges.c`) |
| `2761` dot | rankset warning names `_cc_1` where native names `_cc_0`; then the port throws (#235) | the `install_in_rank, line 1141` line equals native's; `_cc_1` may remain | the component's name comes from component numbering (`lib/pack/ccomps.c`), not from `mark_clusters`. T3 diagnoses it: fix it if the origin is in T3's write-set, otherwise file per the queue rules and journal |

`2761_1` has the same layout and native's `_cc_0` already; it must reach
`scope=` (rankset lines plus the `install_in_rank` line).
