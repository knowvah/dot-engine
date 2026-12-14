# Survey: issue #320

Diff lines against native (carried 16.1.3), base `0ba4706c` → expected head.
`compare.mjs` prints one row per input and format; `0` means equal. Planning's
rows: [results/probes-planning.tsv](results/probes-planning.tsv),
[results/clustlabel-planning.tsv](results/clustlabel-planning.tsv).

## Probes that move

| Probe | Why | dot | xdot | json | stderr |
|---|---|---|---|---|---|
| `circo-y08-labelpin` | #315 | 15 → 0 | 23 → 0 | 0 | err= |
| `dot-c205-names` | #205 | 8 → 0 | 8 → 0 | 178 → <= base | err= |
| `dot-c205-sub` | #205 | 24 → 0 | 24 → 0 | 176 → <= base | err= |
| `dot-c262-1` | #262 | 1 → 0 | 1 → 0 | 0 | err= |
| `dot-c262-2` | #262 | 4 → 0 | 3 → 0 | 0 | err= |
| `dot-c262-3` | #262 | 1 → 0 | 1 → 0 | 0 | err= |
| `dot-c262-4` | #262 | 1 → 0 | 1 → 0 | 0 | err= |
| `dot-c262-html` | #262 | 1 → 0 | 1 → 0 | 0 | err= |
| `dot-c293-draw` | #293 | 4 → 0 | 0 | 0 | err= |
| `dot-c293-empty` | #293 | 4 → 0 | 0 | 0 | err= |
| `dot-c293-ldraw` | #293 | 4 → 0 | 1 → 0 | 0 | err= |
| `dot-c294-1` | #294 | 1 → 0 | 1 → 0 | 0 | err= |
| `dot-c305-1` | #305 | 4 → 0 | 1 → 0 | 365 → <= base | err= |
| `dot-c305-2` | #305 | 1 → 0 | 1 → 0 | 333 → <= base | err= |
| `dot-c305-3` | #305 | 3 → 0 | 0 | 0 | err= |
| `dot-c305-draw` | #305 | 4 → 0 | 0 | 0 | err= |
| `dot-x01-nodeempty` | node `print` | 1 → 0 | 1 → 0 | 0 | err= |
| `dot-x04-edgeempty` | edge `print` | 1 → 0 | 1 → 0 | 0 | err= |
| `dot-x05-portdef` | write_port | 2 → 0 | 2 → 0 | 5 → <= base | err= |
| `dot-x06-key` | edge key | 8 → 0 | 12 → 0 | 3 → <= base | err= |
| `dot-x07-defnode` | write_node_test | 1 → 0 | 0 | 0 | err= |
| `dot-x13-bblate` | pinned computed keys | 8 → 0 | 10 → 0 | 0 | err= |
| `dot-x17-layoutsub` | layout warning | 0 | 0 | 0 | err≠ → err= |
| `dot-x18-sortnames` | name sort | 6 → 0 | 6 → 0 | 35 → <= base | err= |
| `dot-x19-linelen` | name wrap | 3 → 0 | 3 → 0 | 76 → <= base | err= |
| `dot-x22-xdotdraw` | root `_draw_=""` | 3 → 0 | 1 → 0 | 0 | err= |
| `dot-x24-edgeattrs` | edge default | 3 → 0 | 1 → 0 | 0 | err= |
| `dot-x25-grapheqn` | #262, re-opened | 1 → 0 | 1 → 0 | 0 | err= |
| `dot-x26-portshtml` | shapes.c message | 0 | 0 | 0 | err≠ (stays) |
| `dot-x27-invisclust` | #293, undrawn cluster | 3 → 0 | 0 | 0 | err= |
| `dot-y01-edgelate` | late defaults | 32 → 0 | 28 → 0 | 2 → <= base | err= |
| `dot-y03-edgekeysub` | edge key | 0 | 8 → 0 | 2 → <= base | err= |
| `dot-y05-htmlname` | html names | 12 → 0 | 14 → 0 | 84 → <= base | err= |
| `dot-y06-printsub` | `print` by level | 5 → 0 | 5 → 0 | 0 | err= |
| `dot-y07-pincluster` | pinned computed keys | 10 → 0 | 7 → 0 | 0 | err= |
| `dot-y09-reopenpin` | #262, re-opened | 1 → 0 | 1 → 0 | 0 | err= |
| `dot-y10-bmp` | name sort | 4 → 0 | 4 → 0 | 0 | err= |
| `dot-y12-anonxdot` | pinned `xdotversion` | 0 | 11 → 2 | 365 → <= base | err= |
| `dot-y14-keyescape` | #205 escapes | 8 → 0 | 8 → 0 | 76 → <= base | err= |
| `dot-y15-edgedefkey` | `edge [key=]` | 1 → 1 | 5 → 1 | 2 → <= base | err= |
| `dot-y19-layoutsub3` | layout warning | 10 → n/a | 15 → n/a | 98 → n/a | err≠ (stays) |
| `neato-c260-endpoint` | #260 | 15 → 0 | 0 | 0 | err= |
| `neato-c260-local` | #260 | 17 → 0 | 0 | 0 | err= |
| `patchwork-c293-ldraw` | #293 | 4 → 0 | 1 → 0 | 0 | err= |
| `dot-z01-htmlnest` | #315 converse, html | 17 → 0 | 29 → 0 | 0 | err= |
| `dot-z02-nestanon` | #262, nested | 3 → 0 | 3 → 0 | 0 | err= |

Added after planning: `w*` in T5 and T6, `v*` in the reviews.

| Probe | Why | dot | xdot | json | stderr |
|---|---|---|---|---|---|
| `dot-v01-endlabels` | stored label points | 0 | 0 | 0 | err= |
| `dot-v02-htmledge` | html edge names | 14 → 0 | 14 → 0 | 329 → 0 | err≠ → err= |
| `dot-v03-htmllabel` | html `label` names | 17 → 0 | 28 → 0 | 211 → 0 | err≠ → err= |
| `dot-v04-localname` | `subgraph ""`, `subgraph "%x"` | 0 | 0 | 0 | err= |
| `dot-v05-builder` | the builder test's graph | 4 → 0 | 4 → 0 | 1 → 1 | err= |
| `dot-w01-htmlsym` | html names | 8 → 0 | 12 → 0 | 117 → 0 | err≠ → err= |
| `dot-w02-layoutkinds` | layout warning | 0 | 0 | 0 | err≠ → err= |
| `dot-w03-htmlsymsub` | html names | 2 → 0 | 2 → 0 | 79 → 0 | err≠ → err= |
| `dot-w04-htmlempty` | `<>` is empty | 10 → 0 | 10 → 0 | 0 | err= |
| `dot-w05-edgenames` | edge key | 7 → 0 | 7 → 0 | 3 → 3 | err= |
| `dot-w06-emptyports` | write_port | 2 → 0 | 2 → 0 | 2 → 2 | err≠ (stays) |
| `dot-w07-htmllinelen` | html `linelength` | 3 → 0 | 8 → 0 | 0 | err= |
| `dot-w08-anonjson` | json block pairing | 0 | 0 | 2 → 0 | err= |
| `dot-w09-anoncluster` | #231 | 0 | 0 | 29 → 0 | err= |

Planned exceptions:

- **`y12` xdot, 2 lines.** An input `xdotversion=1.5` sets the xdot version
  (`plugin/core/gvrender_core_dot.c:xdot_begin_graph`); the port always writes
  1.7. Another file, not filed yet: T6 reports it.
- **`y15`, 1 line.** `edge [key=k]` is dropped by `grammar.y:bindattrs`;
  #379 and #321 own it.
- **`y19`.** Native exits 1 after the warning, because the root's `layout` is
  empty; #318 group `engines`. Expect one thing here: the warning is the first
  line of the port's stderr.
- **`x26` stderr.** The port's message shows the html marker byte in
  `port p unrecognized` (`shapes.c`); T6 adds it to #322.
- **`w06` stderr** (a probe added in T5). `tailport=<>` prints
  `port \001 unrecognized` where native takes it as no port; the same line of
  #322. Code review: revisit if #322 closes.
- **`v05`, `w05` and `w06` json.** The parser's `key` attribute (#379; `v05` and
  `w05`), and `headport="n:"` read back as `n` (`w06`); the same on base and head.
- **json rows marked `<= base`.** Read the json diff of each on the head. A
  line that is wrong because of the dot text is this mission's; a line that is
  wrong in json's own writer is not. Say which in the journal.

## Probes that must stay equal

Equal to native in all three formats, stdout and stderr, on the base:

`circo-c315`, `dot-c294-2`, `dot-c294-3`, `dot-c315`, `dot-x02-nodeemptysub`, `dot-x03-nodeonlysub`, `dot-x08-nodefault`, `dot-x09-anon`, `dot-x10-anonlate`, `dot-x11-anonnest`, `dot-x12-bbinput`, `dot-x14-strict`, `dot-x15-nodelabel`, `dot-x16-unbound`, `dot-x20-dupattr`, `dot-x21-labelempty`, `dot-x23-htmlval`, `dot-x28-emptysubs`, `dot-x29-xlabel`, `dot-x30-record`, `dot-y02-htmlanon`, `dot-y04-noattrnode`, `dot-y08-labelpin`, `dot-y11-anonclust`, `dot-y13-labelroot`, `dot-y16-portundir`, `dot-y17-nodefdict`, `dot-y18-layoutsub2`, `fdp-c315`, `fdp-y11-anonclust`, `neato-c315`, `neato-y11-anonclust`, `osage-c315`, `osage-y08-labelpin`, `patchwork-c315`, `patchwork-y08-labelpin`, `sfdp-c315`, `twopi-c315`, `dot-z03-scopes`.

## Corpus: the case #315 names

`graphs/clustlabel.gv` under circo, twopi and sfdp: dot 15 → 0, xdot 23 → 0,
json 0 → 0.

## Reach set

`reach.mjs <bundle> <dir...>` parses every input (no layout) and lists those
that can reach a changed branch. It found 147 under
`~/git/graphviz-16.1.3/tests`: [reach.tsv](reach.tsv), reasons then path.
The list also names what was not scanned. Three are over 8 MB (`too-large`):
`1864.dot`, `2475_1.dot`, `2593.dot`. Five the port's parser rejects
(`unparsed`): `1411.dot`, `1494.dot`, `1676.dot`, `imagepath_test/base.gv`,
`share/b545.gv`. Leave the eight out of a comparison.

| Reason | Inputs | Meaning |
|---|---|---|
| `anon` | 132 | an anonymous subgraph |
| `emptyattr` | 33 | a subgraph's own empty graph attribute |
| `emptydef` | 13 | an empty `node` or `edge` default |
| `pin` | 7 | a subgraph pinned by a later assignment |
| `edgedef` | 4 | an `edge` default for a computed attribute or a port |

No input has a name that needs quotes, an html name, an edge `key`, an empty
html port, an html `linelength`, a subgraph `layout`, or an input draw string on
a graph. Planning did not run native on this set: the machine was at load
75 to 150.

Expected: a row that equals native on the base still does, and no row's count
grows. Many rows differ from native for layout reasons; judge those by the
queue rules' two exceptions.
