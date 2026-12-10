# Survey: issue #319, group `anchors`

Planning base `56e61696`, carried 16.1.2 oracle, `harness/compare.mjs`
(svg header and json formatting normalised). Cells: diff lines against native
on stdout (`E` = stderr differs). Probes are dot unless the task adds
engines. Expected head: `→ 0` means 0 in every format of that row and `err=`;
`unchanged` means the same cell as planning (a deferred group's row).

## Probe rows

| Probe | What | svg | cmapx | imap | dot | xdot | json | plain | Expected head |
|---|---|---|---|---|---|---|---|---|---|
| `dot-c220-plain.gv` | #220 control (no `-y` option yet) | 0 | 0 | 0 | 0 | 0 | 0 | 0 | unchanged |
| `dot-c247-rotate.gv` | #247 rotate=90 map areas | 0 | 6 | 4 | 0 | 0 | 0 | 0 | → 0 (T4) |
| `dot-c249-clust.gv` | #249 cluster inherits id="G\G" | 4 | 0 | 0 | 0 | 0 | 0 | 0 | → 0 (T2) |
| `dot-c249-idsubst.gv` | #249 id escapes | 6 | 2 | 0 | 0 | 0 | 0 | 0 | → 0 (T2) |
| `dot-c250-record-tip.gv` | #250 record tooltip, Mrecord target | 6 | 2 | 1 | 0 | 0 | 0 | 0 | → 0 (T1) |
| `dot-c250-record.gv` | #250 record URL | 3 | 1 | 1 | 0 | 0 | 0 | 0 | → 0 (T1) |
| `dot-c252-edgehtml.gv` | #252 html edge label cell | 0 | 1 | 1 | 0 | 0 | 0 | 0 | → 0 (T3) |
| `dot-c253-clust.gv` | #253 cluster tooltip -> cell | 2 | 2 | 0 | 0 | 0 | 0 | 0 | → 0 (T1) |
| `dot-c253-node.gv` | #253 node URL/target -> cells | 4 | 4 | 1 | 0 | 0 | 0 | 0 | → 0 (T1) |
| `dot-c254-textpath.gv` | #254 labelaligned | 4 | 0 | 0 | 0 | 2 | 2 | 0 | unchanged (attributes) |
| `dot-c291-tooltip.gv` | #291 html record field + tooltip | 7 | 5 | 1 | 0 | 0 | 0 | 0 | → 0 (T1) |
| `dot-c291-url.gv` | #291 html record field + URL | 3 | 1 | 1 | 0 | 0 | 0 | 0 | → 0 (T1) |
| `dot-c306-dpimargin.gv` | #306 dpi + margin | 4 | 0 | 0 | 0 | 0 | 0 | 0 | unchanged (pagination) |
| `dot-c307-margin.gv` | #307 center + margin<0 | 4 | 0 | 0 | 0 | 0 | 0 | 0 | unchanged (pagination) |
| `dot-c307-viewport.gv` | #307 center + viewport | 4 | 0 | 0 | 0 | 0 | 0 | 0 | unchanged (pagination) |
| `dot-k1-bgwarn.gv` | checklist 1: init_xdot name | 0E | 0E | 0E | 0E | 0E | 0E | 0E | err= (T5) |
| `dot-k2-bgtext.gv` | checklist 2: _background T op | 14 | 2 | 1 | 9 | 13 | 90 | 3 | unchanged (native SIGSEGV) |

`dot-k2-bgtext`: native exits SIGSEGV in every format (no reference); the
row only shows the port's output stays as it is.

## Two-render rows

<!-- Code review: twice-head.tsv may predate later review fixes, so it may not
reflect final HEAD behaviour. Revisit if the two-render rows are cited as
final-HEAD evidence; regenerate then. Re-run on the review-2 head
(2026-12-11): byte-identical, 12/12 equal. -->

One layout, then a first render, then svg, in one process (#280).
Native: `bash harness/twice/build.sh`, then
`GVBINDIR=/tmp/ghl1612-carried $TMPDIR/i319/twice-native <gv> dot svg seq:<script>`
(`.agent-notes/issue-191.md`: the format argument comes before `seq:`).
Port: `npx tsx harness/twice/probe.ts <gv> dot <script>`. Compare the
anchor ids (`grep -o '"[a-z]*_\?[a-z]\+[0-9]\+_[0-9]\+"'`). Planning
output: [results/twice-planning.tsv](results/twice-planning.tsv); native
captures in [twice/native/](twice/native/).

```
H=plans/issue-319-render-audit/harness
for p in anchor-objs anchor-clust; do
  for s in l,svg,svg l,cmapx,svg l,plain,svg l,json,svg l,json0,svg l,imap,svg; do
    t=$p.seq-$(echo $s | tr , _).txt
    nat=$(grep -o '"[a-z]*_\?[a-z]\+[0-9]\+_[0-9]\+"' $H/twice/native/$t | tr '\n' ' ')
    port=$(npx tsx $H/twice/probe.ts $H/twice/$p.gv dot $s 2>&1 \
      | grep -o '"[a-z]*_\?[a-z]\+[0-9]\+_[0-9]\+"' | tr '\n' ' ')
    [[ $nat == "$port" ]] && v=equal || v=DIFF
    echo -e "$t\t$v\tnative: $nat\tport: $port"
  done
done
```

| Script | anchor-objs (planning) | anchor-clust (planning) | Expected head |
|---|---|---|---|
| `l,svg,svg` | equal | equal | equal (T3) |
| `l,cmapx,svg` | DIFF | DIFF | equal (T3) |
| `l,plain,svg` | DIFF | DIFF | equal (T3) |
| `l,json,svg` | DIFF | DIFF | equal (T3) |
| `l,json0,svg` | DIFF | DIFF | equal (T3) |
| `l,imap,svg` | DIFF | DIFF | equal (T3) |

## Corpus reach rows

Inputs from planning's scan of the whole corpus universe: `reach-anchor.txt`
(25 inputs that set an anchor attribute; svg, cmapx, imap, json, plain) and
`reach-rotate.txt` (7 inputs that rotate; svg, cmapx, imap). Paths are
relative to `~/git/graphviz-16.1.2/tests`. Platform reference copies
(`linux.*`, `windows`, `share`, `nshare`) are left out as duplicates.

| Set | Rows | Equal on base | Not equal on base | Expected head |
|---|---|---|---|---|
| anchor | 125 | 110 | 15: `1879`, `2619_1`, `2619_2` × 5 formats; native exits 1 after warnings with complete stdout (`.agent-notes/issue-175.md`); the rows differ in every format on the base (divergences that predate this mission, not diagnosed at planning) | the 110 stay equal; on the 15, no line that equalled native on the base differs (queue rules' toward-native exception) |
| rotate | 21 | 21 | 0 | 21 equal |

Planning's line scans found no corpus input that sets an `id` with a `\G`,
`\N`, `\E`, `\T` or `\H` escape, none with an html edge label carrying
`href` on the edge's line, and none that combines anchors with rotation: the probes carry #247,
#249, #252 and #280; the reach rows guard against regressions.

