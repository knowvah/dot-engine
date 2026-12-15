<!-- SPDX-License-Identifier: EPL-2.0 -->

# Decisions: issue #264

## Auto-confirmed (unattended)

Planned without a reviewer on 2026-12-14. Each decision took the recommendation. The
maintainer's ruling on #264 (issue comment): **"Yes, copy the C code."** That covers the
builder API and the layout's own `agsubg` calls, which the ruling question named together.

### AD-1: the copy lives in the model's `agsubg`, with the parser sharing its core

C's `agsubg(g, name, 1)` → `localsubg` → `agopen1` → `agraphattr_init` → `agmakeattrs(parent,
subg)` (`lib/cgraph/subg.c:30-45,52-68`, `graph.c:68-92`, `attr.c:165-188,379-388`): the
new subgraph's record takes the `defval` of every symbol on the parent's dict view.

Move `effectiveGraphDefaults` (today a private of `src/parser/graph-attr-syms.ts:146`) and
the seeding loop into `src/model/cgraph-ops.ts`, beside `hasLocalGraphSym`,
`localGraphAttrs` and `agxsetGraph` (the same family). Export:

```ts
/** The values agmakeattrs copies: nearest local symbol's defval, scope -> root. */
export function effectiveGraphDefaults(scope: Graph): Map<string, string>
/** Seed each key of `values` that `sg` does not hold into sg.attrs, marking it seeded. */
export function seedGraphAttrs(sg: Graph, values: ReadonlyMap<string, string>): void
/** @see lib/cgraph/attr.c:agmakeattrs */
export function agmakeattrs(context: Graph, sg: Graph): void  // = seed(sg, effective(context))
```

`agsubg` calls `agmakeattrs(parent, subg)` on create only (not when it finds an existing
subgraph, as C's `agfindsubg_by_id` path returns before `localsubg`). The parser keeps its
present order: snapshot before the body, run the body, seed the keys the body did not set.
Its wrapper (today `agmakeattrs(parent, sg, body)` in `graph-attr-syms.ts:180`) is renamed
(executor's choice of name, for example `agmakeattrsAround`) and calls the two exported
pieces. The model must not import from `src/parser/`.

Rejected:
- Copying in the builder only (`src/api/builder.ts`). The ruling is "copy the C code", and
  in C the copy is `agsubg`'s, so every caller gets it (`_new_rank`, `xxx`, projections).
- Seeding before the parser's body (one code path for both). Equivalent in reasoning, but it
  changes when `sg.attrs` holds keys during the body, which `declareGraphAttr` and the
  snapshot readers see; the parser's output is pinned by goldens and the corpus and gains
  nothing. Not worth the risk in this mission.
- A new `src/model/graph-attr-copy.ts`. `cgraph-ops.ts` is 312 lines; the move adds about
  45, under the 500-line limit, and keeps the symbol helpers together.

### AD-2: a programmatic subgraph gets no `graphDefaultsSnapshot`

Only the parser sets the snapshot. Every reader takes `attrs` first and the snapshot as a
fallback (`src/common/attr-get.ts:45`, `src/render/json.ts:328`, `src/layout/dot/rank.ts:392`,
`src/layout/dot/position.ts:118`, `src/async/collect.ts:165`), and seeding puts every copied
value in `attrs`. A snapshot on a pack projection would be wrong: `projectOne` replaces
`attrs` with the original subgraph's (`agcopyattr`), and a key the original lacks would leak
back through the fallback.

### AD-3: the builder's graph setters are `agsafeset`, through `agxsetGraph`

`GraphBuilder.setAttr`, `setHtmlAttr` and the `attrs` argument of `addSubgraph` call
`agxsetGraph(sg, k, v)` (`src/model/cgraph-ops.ts:283`) instead of `attrs.set`: setting a
key gives the graph a local symbol (`agxset_`, `attr.c:506-516`), so the key stops being a
seeded one and `-Tdot` prints it. No pin (`unviewsubgraphsattr` belongs to `agattr`, not
`agxset`): a subgraph made after the parent's update views it through the dict.

Evidence (planning, `harness/agsafeset-order.c` linked against the carried build's libcgraph
and libgvc): root `label=R1`, make `cluster_a`, root `label=R2`, make `cluster_b` in it, set
`cluster_a` `label=A`, make `cluster_c`. C's `agget`: a `R1`, b `R2`, c `A`; `-Tdot` prints
`label=A` on `cluster_a` only (`harness/agsafeset-order.native-16.1.3.txt`). A forged
version of this design gave the same values and byte-equal `-Tdot` (`harness/order.ts`).
Without AD-3, `src/api/builder.test.ts`'s `dot-v05-builder` case breaks: `cluster_c`'s
`label: 'C'` lands on a key seeded from the root's `label=''` and stops printing.

Node and edge setters are unchanged.

### AD-4: a pack projection drops the seeded marks after its `agcopyattr`

`projectOne` (`src/layout/dot/pack-components.ts:110-111`) creates the projection with
`agsubg` (now seeding the component's values), then copies the original subgraph's
`attrs` whole, as `agcopyattr` does (`lib/pack/ccomps.c:projectG`). `agcopyattr` calls
`agxset` for every symbol, so every key becomes local: set `proj.seededAttrs = undefined`
after the copy. The values are the base's, so no output may change.

### AD-5: `_new_rank` and `xxx` need no call-site change

- `_new_rank` (`src/layout/dot/mincross-build.ts:153`; C `mincross.c:976`) now holds the
  root's values, as in C. It lives from mincross to `removeFill`, which runs before splines
  (`dotinit.c:294-295`); nothing between reads a subgraph's graph attributes. The
  `newrank-fill` probe and the six `newrank` corpus inputs check it.
- `xxx` (`src/layout/dot/splines-flat.ts:180`; C `dotsplines.c:1177-1179`): C's `cloneGraph`
  declares one graph attribute on `auxg`, `rank=""`, which `xxx` copies and `agset` replaces
  with `source`. The port's `cloneGraph` (`splines-flat.ts:70`) gives `auxg` no graph
  attributes, so the copy is empty and `xxx` holds `rank=source` alone, as in C. Leave it.

### AD-6: subgraph builders that bypass `agsubg` stay as they are

`src/layout/pack/ccomps.ts` (`copyParentAttrs`, already the copy for a root parent), dot's
`cccompsWithClusters` (no copy; #349 owns it), and the derived graphs of circo, neato and fdp
build `Graph` objects directly. They are not `agsubg` and are outside this issue.

### AD-7: one `fix` commit, without a `BREAKING CHANGE` footer; the maintainer decides

Subject `fix(cgraph): copy the parent's graph attributes in agsubg`. The body says what a
builder caller sees change (inherited `getAttr`, drawn labels and styles, the
plantuml-engine wrapper-cluster case named on #264), and that it now equals native for the
same graph as DOT text. No signature or type changes, so no footer; the maintainer signs and
may reword it (a footer makes semantic-release cut a major version). Docs: the English
`docs-site/guide/build-a-graph.md` and the `addSubgraph` JSDoc. Translated pages go stale
through the i18n hash banner, which never fails a test (`scripts/docs-i18n-status.mjs`).

## Planning evidence

`harness/probes.ts` (run from the repo root: `npx tsx plans/issue-264-agsubg-agmakeattrs/harness/probes.ts`)
renders six cases three ways: native on the DOT text, the port on the DOT text, the port on
the API build of the same graph.

| Case | svg: dot text / API, base | dot: dot text / API, base | Forged design (API) |
|---|---|---|---|
| `label-before` | EQ / DIFF | EQ / DIFF | EQ, EQ |
| `cluster-attr` | EQ / DIFF | EQ / DIFF | EQ, EQ |
| `rank-same` | EQ / DIFF | EQ / DIFF | EQ, EQ |
| `nested-override` | EQ / EQ | EQ / EQ | EQ, EQ |
| `wrapper` | EQ / DIFF | EQ / DIFF | EQ, EQ |
| `newrank-fill` | EQ / DIFF | DIFF / DIFF | EQ, DIFF |

`newrank-fill -Tdot` differs on the DOT text too: the port writes the fill node
`__fill_1_0` inside `cluster_x`. That is #308 (`lib/cgraph/node.c:agdelnode`: the port
walks up from the graph, C applies down through the subgraphs), already open. So the test
compares that case's svg only.

The forged design (AD-1 to AD-4 inlined, then reverted) also kept `npm test` green: 701
files, 18353 tests.

`harness/reach.txt` (15 dot rows): base equals native on all 15. Chosen as every corpus
input with `newrank` or `clusterrank=global` (reaches `_new_rank`: 1898, 1724, 1221) and
every `.dot` input with `pack` or `packmode` (reaches `projectOne`: 2761, 2761_1, 2458,
2769, 2769_1, 2769_2, 2682, 2768_1, 2768_2, 1896, 2683, 2592). Dropped: 1864 and 2621 (native
and port both pass the 120 s cap), 1676, 1494 and 2782 (native exits 1; no drawing).

## Found on the way

- #308 (above): open, nothing to file.
- `serialize` (`src/parser/index.ts:482`) prints a parsed subgraph's seeded values
  (`subgraph cluster_a { label=R; ... }` for an inherited root label). It is the port's own
  writer with no C counterpart, so the queue's filing rule (a C file and function) does not
  apply. T3 records it in `.agent-notes/issue-264.md` and not as an issue.

## Operational readiness (auto-confirmed)

- Observability: N/A, a library function.
- Rollback: revert the one commit; no data or format migration.
- Scale: one map walk per created subgraph, the parser's existing cost.
- Backwards compatibility: builder output changes toward native (AD-7). Known caller:
  plantuml-engine's `src/core/graph-layout-build.ts:366-392`, read-only to this mission.

## Baseline (2026-12-14, `e305c27a`)

`npm run typecheck` exit 0; `npm test` 701 files, 18353 tests, exit 0. Tree clean. Oracle
preflight: `config8` present in `/tmp/ghl1613-carried` and `/tmp/ghl1613-carried-all`.
