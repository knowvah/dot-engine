# Decisions: issue #320

## Auto-confirmed (unattended)

Planned by `/plan-mission --unattended next` on 2026-12-13. Each decision took
the planner's recommendation; the rejected options are kept for audit.

| AD | Decision |
|---|---|
| AD-1 | Keep the map-based model with its provenance sets; do not introduce `Agsym` objects |
| AD-2 | The writer asks three questions as C does: local symbol? record value? inherited symbol? |
| AD-3 | One pure function per object computes what the layout stores; write-back and writer share it |
| AD-4 | Parts are `{name, value}` entries until the last step |
| AD-5 | An edge's key prints from `Edge.name`, else from its `key` attribute |
| AD-6 | #264 waits for a ruling |
| AD-7 | `layout`'s warning is ported in the parser; engine choice is not |

## AD-1: keep the model

**Question.** How should the port represent `attr.c`'s dictionaries?

- **A. Port `Agsym_t`/`Agattr_t` as objects.** Rejected: `attrs` is read in
  102 non-test files under `src/` (316 get/has/set sites), so the change would
  reach every engine for a writer defect.
- **B. One more special case per child.** Rejected: it is what the audit was
  opened to end.
- **C. Keep `attrs` and the provenance sets; make the writer literal (chosen).**

**Why C is enough.** For a graph, C keeps a value twice: in the record
(`agxget`) and, if the graph has a local symbol, in that symbol's `defval`.
`agxset_` and `setattr` always write both, and `unviewsubgraphsattr` copies
record to symbol, so the two are equal whenever the symbol exists. The model
therefore needs only:

| C | Port |
|---|---|
| record value | `g.attrs.get(k) ?? ''` (seeded copies included) |
| local symbol exists | `hasLocalGraphSym(g, k)` (`src/model/cgraph-ops.ts`) |
| `sym->print` | root only: `printGraphAttrs`, plus the node and edge sets T2 adds |

`agattr` called by a C program can break the equality (a new global definition
gives every graph the value); no port entry point does that. It is part of #264.

## AD-2: the writer's rules

Stated once, from `write.c`; T3 and T4 implement them and nothing else.

- **`write_dict`.** For each local symbol: skip it when its value is empty,
  its own `print` is unset, and either this is the graph being written, or the
  symbol it would inherit (nearest up the parent chain) is empty with `print`
  set. Everything else prints, empty or not.
- **`irrelevant_subgraph`.** Anonymous, every graph attribute's record text
  equal to the parent's, and no local node or edge symbol. `strcmp` ignores
  the html flag: under `foo=<a>`, a block with `foo="a"` is left out (z01).
  A block directly under the root is always written after a layout, because
  the root's `bb` is never empty and the block's is.
- **`write_nondefault_attrs`.** Print a value when it differs from the writing
  scope's default, html flag included (C compares interned pointers).
- **`write_node_test`.** Not yet written in this scope, and either no edges in
  this scope or some value differs from the **root's** default.
- **`write_port`.** The edge's own record value; no default fallback.

## AD-3: computed values

**Question.** C stores `pos`, `bb`, `_draw_` and the rest in the attributes
*before* `agwrite`. The port writes first and stores after.

- **A. Store first, then write.** Rejected: `-Tjson` relies on the order
  (`HeldXdotRenderer` in `src/render/json.ts` holds the write-back until the
  json is built).
- **B. Keep the order; compute the stored values in one pure function per
  object kind (chosen).** `write-back.ts` sets them; the writer lays them over
  the record. Today the two lists are written twice and have drifted
  (`echoAttr`, `computedPart`, `clusterAttrs`).

A value `agxset` puts on a graph also gives that graph a local symbol. So a
computed key counts as local in the writer, and the write-back must remove the
key from `seededAttrs`.

## AD-4: entries

Parts are strings such as `lp="1,1"` today, and the writer recovers the name
with `indexOf('=')`. That breaks on a name that holds `=` (x18). Entries carry
the raw name; `agstrcanon` runs on name and value at output (#205), and the
sort compares the names' bytes as `strcmp` does, without the html marker (y05).

## AD-5: edge keys

`write_edge_name` prints `key=` first, before the sorted attributes. The
parser still stores `key` as an attribute (#379 will pass it to the edge's
name), so the writer takes `Edge.name`, and falls back to the `key` attribute
when that differs from the scope's `key` default. The fallback goes with #379.
A `key` in an `edge [...]` statement still prints (y15); that is the parser's.

## AD-6: #264 waits for a ruling

**Question.** Should `addSubgraph` copy the parent's graph attributes, as C's
`agsubg` does?

- **A. Port it here.** Rejected for an unattended run: it changes what the
  published builder returns and draws. Example from the known consumer,
  plantuml-engine `src/core/graph-layout-build.ts:366-392`: it sets a title
  table as `label` on a cluster and then adds unlabelled wrapper clusters
  inside it. Those would inherit the title and grow.
- **B. Leave it, and ask (chosen).** The question is on #264, now labelled
  `needs-ruling`. T2 puts the copy in one function (`agmakeattrs`), so the
  port after a ruling is a call in `agsubg`.

The layout's own callers (`_new_rank`, `xxx`, pack projections) go through the
same `agsubg` and wait with it.

## AD-7: the layout warning

`setattr` warns `layout attribute is invalid except on the root graph` when a
subgraph **updates** its own symbol: on the second assignment, or on the first
when no graph had declared `layout`. T2 ports that. On y19 native then fails
with `Layout type: "" not recognized` because the root holds an empty
`layout`; that is engine selection, `deferred: #318 group engines`.

## Blast radius

- **Data model:** three optional root-only fields on `Graph` (`printNodeAttrs`,
  `printEdgeAttrs`, `htmlAttrNames`); `firstGraphDecl` goes once nothing reads
  it. No stored format.
- **API contracts:** no signature or option changes. dot and xdot text moves
  toward native.
- **Builder graphs** (`src/api/builder.ts`): no statement set their attributes,
  so no symbol carries `print`, as after C's `agattr`. An empty root attribute
  is therefore no longer written, and an edge's `key` prints first. Code review:
  revisit if a builder consumer such as plantuml-engine relies on an empty
  root attribute in dot text.
- **Service dependencies:** none. No new package or environment variable.
- **Documentation against code:** the comment on `writeDictSkips` says `print`
  is assigned nowhere; `grammar.y:389` assigns it (T3 removes the comment).
  The #319 harness header names ADR-0004; the oracle is ADR-0006's. The
  inventory README was generated on 16.1.2; the function list is unchanged.

## Operational readiness

- **Observability:** N/A, a library. The signal is the gates and the survey.
- **Rollback:** Reversible; revert the one commit. Tests read this directory's
  `harness/` (`test/helpers/audit-320.ts`), so moving `plans/` breaks them.
- **Scalability:** the node test now compares records. Read the root defaults
  once per `serialize`, and test `has_no_edges` first. Time `-Tdot` on corpus
  `2108` on base and head; report a slowdown of the write above 10%.
- **On-call:** the likely failure is an attribute that stops or starts
  printing; the probes and reach rows detect it.
- **Compatibility:** text output only; see #264 for the part that is not.

## Baseline (planning, 2026-12-13, base `0ba4706c`)

`npm run typecheck` exit 0. `npm test` exit 0: 667 files, 17298 tests. Tree
clean. The project has no separate lint command.
