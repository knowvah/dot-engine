# Survey: issue #404 probes

Captured 2026-12-15 at base `0ef01f9b` against the carried 16.1.3 oracle
(`native/ORACLE`), engine dot unless the name starts with one. Each probe runs
in `plain`, `dot`, `xdot`, `json`, `svg`; `compare.mjs` reads it as bytes (and
with `MODE=string` as text), compares text formats and stderr as bytes, svg and
json with the golden comparators. Native read on stdin; `<stdin>` rewritten.
Base results: `results/probes-base.tsv`; native outputs: `native/`
(`recapture.sh`).

**Expected head:** every probe equal in every format, stdout and stderr, except
the rows below the table's "Unchanged" line. A difference left with another
cause gets its own issue (T5, follow-up 3) and is journalled with its mechanism.

| Probe | Input (bytes) | Rule / function | Base differs in |
|---|---|---|---|
| b01-lead | `EF BB BF` ` digraph G { a }` | BOM rule (#341) | all, throws |
| b02-inner | `digraph G { EF BB BF a }` | BOM rule | all: extra node |
| b03-glued | `EF BB BF digraph{a}` | NAME beats BOM | equal (pin) |
| b04-newline | BOM `\n` `digraph{a}` | BOM rule | all, throws |
| b05-afternum | `width=2 EF BB BF ]` | NUMBER + yyless + BOM | all (warns whole char, then throws) |
| b06-edge | `a -> b EF BB BF -> c` | BOM rule | all: extra node |
| b07-beforedigit | `width= EF BB BF 2` | NAME beats BOM | equal (pin) |
| b08-inkeyword | `di EF BB BF graph` | NAME | equal (pin) |
| b09-double | two BOMs glued | NAME | equal (pin) |
| b10-instring | BOM in a quoted string | qstring | equal (pin) |
| n01-lead | `width=2 C3 A9` | chkNum byte (#342) | stderr |
| n02-invalid | `width=2 C0` | chkNum byte | equal (pin) |
| n03-twodots | `width=1.2.3` | twoDots | equal (pin) |
| n04-astral | `width=2 F0 9F 98 80` | chkNum byte | stderr |
| n05-dotlead | `width=2. C3 A9 height=1` | chkNum byte | stderr |
| l01-filenum | `#line 5 "foo.gv"`, `1x`, `]` | storeFileName, chkNum, aagerror | stderr |
| l11, l13, l14, l15 | `#line 0 "z"`, `#line 3 "unterm`, `#line 3 ""`, indented `#` | ppDirective branches | equal (pin) |
| l12-line | `# 3 "x.gv"` | storeFileName, aagerror prefix | stderr |
| l16-line | `# 4`, `1x` | chkNum line after ppDirective | stderr |
| l17-line | `#line 9 "m.gv"` inside a body | both | stderr |
| l18-line | `#line 2 "a.gv"` then `#line 7` | the name persists | stderr |
| e01..e12 | `@`, unclosed comment, string, html string, `->` in graph, `--` in digraph, `# 7`, 0x01 token, keyword case, `-`, lines in strings | the other scan.l rules, aagerror | equal (pins) |
| h01-comment | `comment="^Ax> ; evil=<y"` | #385 row 1 | dot, xdot, json, svg |
| h02-namelabel | `"^An" [label="^Ax> ; evil=<y"]` | #385 row 2 | all |
| h03-htmlnode | `b -> <h>` | #206 | all |
| h04-issue206, fdp-h04 | #206's input | #206 (cluster, labels, json) | all |
| h05-html01 | `<^Ax> -> b` | html name holding 0x01 | plain, xdot, json, svg |
| h06-quoted01 | ports, keys, graph and attribute names starting with 0x01 | #385 Done-when | all |
| h07-subg01 | `subgraph "^Acluster_a"` | #385 Done-when | dot, xdot, json |
| h08-ports | `a:"^Ap"`, `d:<q>` | ports | all |
| h09-keys | keys `"^Ak"`, `<k>`, `k` | edge keys | all |
| h10-attrnames | `"^Aw"=1`, `<v>=2`, graph-level | attribute names | dot, xdot, json |
| h11-graphname | `digraph "^Ag"`, `\G` | graph name | all |
| h12-htmlroot | `digraph <g>`, `<a>` and `"a"` | root, two nodes | all |
| h13-clusters | html cluster, quoted 0x01 cluster, `lhead=<cluster_h>` | cluster prefix, value reader | all |
| h14-samename | `<n> -- "n" -- n` | identity vs text | plain, json, svg |
| h15-misc | `URL=<u> tooltip=<t>`, `<%1>` | value readers, `%` | svg |
| v01-htmlvalues | `color=<red> shape=<box> width=<2> ...` | value readers (AD-3) | all |
| **Unchanged** | | | |
| z01-nulstring | NUL in a quoted string | `io.c:ioread` (follow-up) | all, stays |
| z02-nul | NUL between tokens | `io.c:ioread` (follow-up) | all, stays |
| n01, n04, n05 with `MODE=string` | | AD-6 (needs-ruling) | stderr, stays |

`^A` is the byte 0x01.

## Reach set

`reach-base.tsv` (`node reach.mjs <bundle>`, every manifest id): 25 ids reach a
changed branch: badnum 19 (1489, 1724, 2743..2784), htmlname 1494 and 1676 (1676
also badnum), ctl01 1474 (also badnum); none holds a BOM or a `#line`. Parse
errors (3: 1411, imagepath_test-base, share-b545) and the five inputs over 4 MB
(world, 1864, 2064, 2475_1, 2593) are listed and must be compared on the head
too. Gate 6 also compares the 7 html probes of #321 and all of #320's.
