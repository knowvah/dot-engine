# Decisions: issue #319, group `anchors`

## Auto-confirmed (unattended)

Planned by `/plan-mission --unattended next` on 2026-12-10; each decision
took the planner's recommendation. Rejected options and the evidence are kept
so the maintainer can audit them.

| AD | Decision |
|---|---|
| AD-1 | This mission takes the `anchors` group (7 children) plus verdicts on every inventory row |
| AD-2 | Nodes resolve their map data into `job.obj` in `renderNode`, as `emit_begin_node` → `initObjMapData` does; anchors read `job.obj` |
| AD-3 | Map data is resolved without renderer feature flags (no `GVRENDER_DOES_*` bits) |
| AD-4 | Edge labels: every renderer's `endEdge` calls the shared `renderEdgeLabels`; map's own label-rect path goes |
| AD-5 | Ids are substituted once, in the obj (`initMapData`), and every writer reads `obj.id` |
| AD-6 | Map rotation lives in `buildMapCtx` / `mapTransform`, not in a new page abstraction |

## AD-1: scope

**Question.** The audit names 3 C files (5368 lines), 11 children, 33
untraced functions and 2 checklist comments. What does one mission take?

- **A. The whole audit.** Rejected: three unrelated subsystems (anchor state,
  page geometry, svg text attributes); #220 alone adds a public
  `RenderOptions` field and touches `output.c` (20 call sites) and
  `gvrender_core_dot.c`. Far beyond 1-4 hours.
- **B. `anchors` first (chosen).** 7 of 11 children share one mechanism
  family: what `job->obj` holds when an anchor or map area is written.
  #291 closes when #250 and #253 land (maintainer, on #291); #280 and #252
  are one fix (maintainer ruling on #252 and #280: "cover all the formats we
  emit").
- **C. `pagination` first** (#306, #307, #220). Rejected for now: #220 needs
  a public-option design, and the other two are svg-only formula fixes that
  wait without harm.

**In scope.** Behaviour: `initObjMapData` / `initMapData` for nodes,
`emit_begin_node` (the anchor and map part), `record_gencode` (the anchor
part; `shapes.c`, reached because #250's area comes from emit.c's map data),
`emit_edge_label`, `emit_end_edge`, `map_label`, `gvrender_ptf_A`'s rotation
branch with `setup_page`'s rotated translation for the map device,
`map_begin_anchor`, `init_xdot`'s warning. Verdicts: every row of the three
files with `gap=1` or `diag=1` in
`~/git/knowvah/dot-engine/plans/function-inventory/functions.tsv` (48 rows).

**Consequences.** #319 stays open with two groups; T5 records
`deferred: #319 group <G>` on their rows.

## AD-2: node map data in `renderNode`

**Context.** C pushes the node obj and calls `initObjMapData(job,
ND_label(n), n)` (`emit.c:308-329`) in `emit_begin_node` (`emit.c:1612-1633`) before the shape's
codefn runs; `poly_gencode` and `record_gencode` then read `obj->url`,
`obj->tooltip`, `obj->target`, `obj->id`, `obj->explicit_tooltip`
(`shapes.c:3862-3874` for records). `emit_html_label`'s `allocObj` copies
those four fields from the owner obj (`htmltable.c:allocObj`).

The port never resolves a node's map data into `job.obj`:
`beginNodeAnchor` (`src/common/poly-gencode.ts:309`) reads the attributes
itself, `recordGencode` (`src/common/record.ts:490`) opens no anchor, and
`setHtmlAnchorObj` (`src/gvc/device.ts:93`) copies url/tooltip/target from a
`job.obj` that holds none (it copies by value, `htmltable-emit-rules.ts:198`).
For clusters, `setHtmlAnchorObj` runs before `resolveObjAnchor`
(`device.ts:281-284`), the same defect in another order.

- **A. Resolve in `renderNode` (chosen).** A node twin of
  `resolveObjAnchor` (`src/gvc/anchor.ts:164`) ports `initObjMapData` for
  nodes (agget with node defaults, `preprocessTooltip`, `\N` substitution,
  tooltip default from the label), runs right after the push and before
  `setHtmlAnchorObj`; the cluster path calls `resolveObjAnchor` before
  `setHtmlAnchorObj`. `beginNodeAnchor` and the new record anchor read
  `job.obj` as C does. One source of truth; matches C's order.
- **B. Keep attribute reads in the codefns and seed `anchorBase` from a
  second resolution.** Rejected: two resolvers that must agree is the
  mechanism of #253 itself.
- **C. Patch only `setHtmlAnchorObj`'s inputs.** Rejected: fixes #253, not
  #250, which needs `obj->url` in `record_gencode`.

**Consequences.** `computeNodeUrlMap` and the svg node anchor see the same
fields. Diagnose first (README stop 5): dump `anchorBase` at the first
`initHtmlAnchor` of `dot-c253-node.gv` and `dot-c253-clust.gv`, as #253
asks, and confirm the copy-before-resolve mechanism before editing.

## AD-3: no renderer feature flags

**Context.** `initMapData` gates each field on `GVRENDER_DOES_LABELS`,
`_MAPS`, `_TOOLTIPS`, `_TARGETS` (`emit.c:162-192`). The port defines the
bits (`src/gvc/job.ts:78-86`) but no renderer sets them.

- **A. Resolve unconditionally (chosen).** The only renderers that consume
  anchor fields are svg and the map family, and both carry all four bits in
  C (`gvrender_core_svg.c:809`, `gvrender_core_map.c:236-243`), so the
  output is the same. `resolveObjAnchor` already works this way for graphs
  and clusters. The html anchor counter (`anchorId++` in `initAnchor`) does
  not depend on the flags, so #280's counts are unaffected.
- **B. Port the feature bits per renderer.** Rejected: setting svg's full C
  flag set would turn on `GVRENDER_DOES_TRANSFORM`, which
  `src/gvc/device-transform.ts:24` short-circuits on: a large, unrelated
  behaviour change. Setting a partial set is a fiction no C renderer has.

**Consequences.** A comment at the resolver states the equivalence and
names the two C feature tables.

## AD-4: edge labels through every renderer

**Context.** C's `emit_end_edge` calls `emit_edge_label` for label, xlabel,
headlabel and taillabel for every renderer (`emit.c:2934-3001`);
`emit_edge_label` opens the label anchor after `emit_label` when the device
has `EMIT_CLUSTERS_LAST` (`emit.c:2882-2893`), and `emit_html_label` numbers
each cell anchor whether or not the device writes it (#280). In the port only
svg (`src/render/svg.ts:177`) and dot/xdot (`src/render/dot.ts:257`) call
`renderEdgeLabels` (`src/gvc/edge-labels.ts:27`). The map renderer writes the
label rectangle itself (`src/render/map.ts:648-678`) and never emits the
label's content (#252); plain, plain-ext (`map.ts:476`, `:499`) and json
(`src/render/json.ts:664`) emit no edge label at all (#280).

- **A. Every `endEdge` calls `renderEdgeLabels` (chosen).** Follows the
  pattern svg and xdot already use. The shared `emitEdgeLabel` gains C's
  `EMIT_CLUSTERS_LAST` branch and `map_label` (through a renderer hook; the
  map renderer's `emitMapRect`-style hook records `computeLabelRectMap`'s
  rectangle before `beginAnchor`). Map's private `emitEdgeLabel` goes.
- **B. Move label emission into `renderEdge` (`src/gvc/device.ts:183`)**
  between new `endEdgeGraphics` / `endEdge` renderer hooks, as C's
  `emit_end_edge` → `gvrender_end_edge` split. Rejected for this mission:
  every renderer's `endEdge` changes shape (svg closes its `</g>` after the
  labels); the blast radius is all formats on every edge for no output gain.
  Journal it as a candidate refactor in `.agent-notes/issue-319.md`.

**Consequences.** json's inner xdot pass already counts the cells once;
native's json counts them twice (`.agent-notes/issue-191.md`). Check the
json row of `harness/twice/` against native before and after; do not add a
second count by guesswork.

## AD-5: id substitution in the obj

**Context.** `getObjId` returns the raw `id` attribute with the layer/page
prefix (`emit.c:204`, `getObjId`); `initMapData` stores
`obj->id = strdup_and_subst_obj(id, gobj)` for `GVRENDER_DOES_MAPS` devices
(`emit.c:169-171`); svg's `svg_begin_node`/`_cluster`/`_graph` and its anchor
write `obj->id`. The port's `RenderJob.objId` (`src/gvc/job.ts:333`) returns
the attribute verbatim and `svgNodeId` / `svgClusterId` / `svgGraphId`
(`src/render/svg-id.ts`) feed the `<g id>` writers; `resolveObjAnchor`
already substitutes `obj.id` for clusters (`anchor.ts:189`) but nothing
prints it.

- **A. Substitute once in the resolver; writers read `obj.id` (chosen).**
  As C. Covers the `<g id>`, the svg anchor id, the cmapx `id`, and a
  cluster that inherits the root's `id` (`\G` expands to the cluster name,
  #249 comment from #251).
- **B. Substitute inside `objId`.** Rejected: `objId` also builds the
  default `node1`-style ids and the gradient prefixes; substituting there
  changes non-map paths C leaves raw (xdot/json print attributes raw).

## AD-6: map rotation

**Context.** `gvrender_ptf_A` swaps axes when `job->rotation`
(`gvrender.c:153-173`) with `setup_page`'s rotated translation
(`emit.c:1542-1547`). `mapTransform` (`src/gvc/anchor.ts:251`) has the
no-rotation branch only; `applyRotation`
(`src/gvc/device-transform.ts:41`) ports the rotation branch and nothing
calls it.

- **A. `buildMapCtx` (`src/render/map.ts:541`) carries the rotation and the
  rotated translation; `mapTransform` picks the branch (chosen).** Smallest
  faithful change on the only path that needs it (svg sets
  `GVRENDER_DOES_TRANSFORM` in C and rotates with a transform attribute).
- **B. Port `setup_page` whole into a shared page object.** Rejected here:
  that is the `pagination` group.

**Consequences.** Check how the map writer orders a rectangle's corners
after rotation: native prints `coords="155,-0,-0,83"` for the root rect
(#247), i.e. the transformed corners unsorted.

## Baseline (planning, base `56e61696`)

- `npm run typecheck` exit 0; `npm test` 653 files, 17092 tests, exit 0;
  `bash test/golden/gates.sh` 5/5 PASS.
- Oracle preflight: `/tmp/ghl1612-carried/config8` and
  `/tmp/ghl1612-carried-all/config8` present.

## Rollback and operational readiness

- **Rollback:** Reversible: one squashed commit on the queue branch;
  `git revert` restores the base. No data model, storage or migration.
- **API contracts:** no signature change. Output changes on anchor-bearing
  inputs only, each toward native: svg `<g id>` / anchor ids with `\G \N \E
  \T \H` escapes, cmapx/imap areas for records, html cells and rotated
  graphs, and svg anchor ids after a non-svg first render. The review added
  three more, each toward native: json and json0 write every `/` as `\/`
  (C `stoj`); the imap `default` line and the cmapx `<map id/name>` are
  escaped as `gvputs_xml` (`&amp;`, `&#45;`); and plain, plain-ext, json and
  the map formats now emit edge labels, so a later svg render on the same
  context numbers its html anchor ids as native does. One change departs
  from native by maintainer ruling: svg colour strings holding `"`, `&`,
  `<` or `>` are XML-escaped (`docs/known-divergences.md` A15).
- **Observability / on-call:** N/A (a library; no service, SLI or alert).
- **Scalability:** label emission now runs for plain, json and map renders:
  one extra label walk per labelled edge in those formats, no new
  allocation in a hot loop. Node map data (AD-3) is resolved for every node
  in every format: up to six attribute lookups and four `\`-substitutions
  per node, where the base resolved it only for the map family's hot-spot
  nodes. Linear in nodes; not benchmarked.
- **Backwards compatibility:** consumers that matched the old raw `id`
  text (`x\G`) in svg now see native's (`xG`); the commit body's "Output
  changes" paragraph lists this and the review's changes.
