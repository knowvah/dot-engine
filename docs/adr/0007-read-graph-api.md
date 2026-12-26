<!-- SPDX-License-Identifier: EPL-2.0 -->

# ADR-0007: A read-only view of a parsed graph

## Status

Accepted 2026-12-13 by the maintainer, as proposed on 2026-12-12 (mission
`plans/read-graph-api/`, decisions 1 to 8 in its `decisions.md`). It names no
oracle: ADR-0006 stays the one that does.

Extended 2026-12-23 with subgraphs and the graph's own attributes (items 2, 9
and 10), because dot-explorer needs them to draw clusters, their labels, the
background and rotated pages. Nothing that existed changed.

## Context

`parse()` returns a `Graph` whose type is public but opaque. A caller that
wants the data in a DOT file, not a drawing of it, has no supported way to get
it: `getLayout` returns geometry after a layout, and the other outputs are
text.

The first such caller is a viewer for graphs too large for SVG. It needs every
node, edge, attribute and stored position of a graph with hundreds of
thousands of nodes, without a layout. Going through the internal classes would
not serve it well either: `Node.outEdges()` scans all edges on each call, so a
loop over all nodes takes time proportional to nodes times edges.

## Decision

`@knowvah/dot-engine/api`, and so the root entry, exports
`readGraph(graph: Graph): GraphReader` and the types `GraphReader`, `NodeView`,
`EdgeView`, `SubgraphView` and `AttributeView`.

1. **It reads; it does not write.** The model classes stay private.
2. **It covers nodes, edges, subgraphs and the graph's own attributes.** The
   last two were left out until a caller needed them.
3. **A node's identity is its `index`,** its place in creation order, which is
   also the order of `nodes()`. Edges name their ends by index. The name is
   not an identity: `"b"` and `<b>` are two nodes, both named `b`.
4. **HTML strings are plain text plus a flag** (`NodeView.htmlName`,
   `AttributeView.html`). The marker the parser puts in front of them never
   leaves the API.
5. **`attributes()` gives what the file set:** the item's own value, else the
   default in force when the item was created, which is cgraph's rule. An
   attribute that was never set for the item is absent. One set to `""`, on
   the item or by a default, is returned as `""`.
6. **`position()` gives the start of `pos`,** y up, in points, or `null`. It
   accepts what `sscanf("%lf,%lf")` accepts, as `user_pos` in
   `lib/neatogen/neatoinit.c` does, for finite decimal numbers.
7. **The view is live.** Nothing is copied when the reader is made, so nodes
   and edges added between two reads appear in the second. `render(graph, 'dot')` stores its layout in
   `pos`, `width` and `height`, and a later read returns those. Changing the
   graph while reading it is not supported.
8. **Reading everything takes time proportional to the graph's size.** A test
   in CI fails if that stops being true.
9. **`subgraphs()` gives every subgraph at any depth, in creation order.** Each
   comes after the one that holds it, and `parent` is the holder's index, or
   null for the graph itself. As with nodes, `index` is the identity and the
   name is not: two holders can each have a subgraph `s`. A subgraph added
   later goes last, so the indices already given stay valid. A nameless
   subgraph has the name cgraph gives it, such as `%3`.
10. **A subgraph's `attributes()` gives only what was set in that subgraph,**
    also when that is the text its parent has. cgraph copies the parent's
    values into a new subgraph. Returning those too would give a plain `{ c }`
    in `xdot` text the page's `_draw_`, and a caller would paint the
    background a second time. The graph's own `attributes()` gives what was
    set on the graph itself.

An argument that is not an object throws `ERR_INVALID_ARG_TYPE`, as the other
functions of this entry do. A malformed `pos` is data, not an error.

## Differences from C

- `agxget` returns `""` for an attribute that is declared somewhere in the
  graph but was never set for this item. The reader leaves it out, because a
  caller that shows attributes wants the ones that were set.
- `%lf` also reads `inf`, `nan` and hexadecimal numbers. `position()` returns
  `null` for those.
- When a graph changes an attribute that it already set, cgraph first gives
  each of its direct subgraphs a symbol of its own with the old value
  (`unviewsubgraphsattr`), and the DOT writer then prints it there. The reader
  leaves that value out: the file did not set it in the subgraph.

As in C, `key` in an edge statement names the edge and is not one of its
attributes, so `attributes()` does not return it. (2.14.0 did, because its
parser stored `key` as an attribute: #379.)

## Alternatives considered

- **Publish `Graph`, `Node` and `Edge`.** Rejected: they mirror cgraph and
  carry layout state. Publishing them would freeze the port's internals.
- **Emit JSON and let the caller parse it.** Rejected: it needs the whole
  graph as one string and then a second copy as objects, which is what a
  caller with a very large graph cannot afford. `-Tjson` also drops empty
  values and adds layout results.
- **Return arrays instead of iterables.** Rejected: a caller that fills its
  own arrays would hold every view in memory at once.

## Consequences

- The release is a minor version; nothing that exists changes.
- A subgraph's view does not show the values it inherits. A caller that wants
  those cannot rebuild them from the parents' views either, since a copy is
  made when the subgraph opens; it would need an addition to this API.
- A caller must keep nodes apart by index. The README says so.
- Strings from `parse(Uint8Array)` can hold lone surrogates (ADR-0005). The
  reader passes them on unchanged.

## Rollback

Reversible until a release carries it. After that, removing `readGraph` or
changing its types is a breaking change and needs a major version.

## Amendment, 2026-12-22: the model types can be named

On 2026-12-18 the maintainer ruled on #407: "Export the types." The issue's
table names the types that public members refer to and no entry exported. For
the graph model these are `Node`, `Edge`, `GraphInfo`, `GraphKind`, `AttrKind`
and `IdMap`. `@knowvah/dot-engine/api`, and so the root entry, now exports
them.

- **They are type exports.** `Node`, `Edge` and `IdMap` are classes; a caller
  can name them but gets no constructor. No runtime export was added.
- **This supersedes two statements above:** the second sentence of decision 1
  ("The model classes stay private") and the rejection of "Publish `Graph`,
  `Node` and `Edge`" under Alternatives considered. The rest stands.
- **`readGraph` is unchanged** and stays the supported way to read a graph, as
  `createGraph` is the way to build one.
- **Open:** whether a change to a field of these types is a breaking change.
  The ruling does not say. #426 asks, and also asks about the further types
  that these refer to, such as `NodeInfo` and `EdgeInfo`, which no entry
  exports. The ruling is as silent on the other types #407 exported, above all
  the interfaces a caller implements: `RendererPlugin`, `LayoutEngine` and
  `SvgParserLike`. #426 did not ask about those when it was filed.

Reversible until a release carries it. After that, removing one of these
exports needs a major version.

## Amendment, 2026-12-24: the remaining types, and what a breaking change is

The maintainer ruled on #426. The rulings close the "Open" item of the amendment
of 2026-12-22.

- **All the types are exported.** The 48 types that the #407 exports refer to can
  be named. `@knowvah/dot-engine/api` has the 26 of the graph model, among them
  `AttrMap`, `NodeInfo` and `EdgeInfo`; `/render` has `XdotPoint`, `XdotAlign` and
  `XdotColorStop`. The root entry has those and the other 19, for renderers and
  parse errors.
- **Six enums are values as well:** `EmitState`, `ObjType`, `PenType`, `FillType`,
  `MapShape` and `LabelType`, from the root entry, so that a renderer can compare
  against them. They are plain enums, because a published `const enum` does not
  compile for a consumer that sets `isolatedModules`. Everything else is a type
  export; no constructor was added.
- **Fields.** Renaming, deleting or retyping a field of an exported type is a
  breaking change and needs a major version. Adding a field is not, and a new field
  has a sensible default so that existing code still works.
- **Interfaces a caller implements** (`RendererPlugin`, `LayoutEngine`,
  `SvgParserLike`). A new required member or a changed parameter is a breaking
  change. New members are optional, with a sensible default when absent.
- **Edge labels.** The library sends an edge's labels to every renderer, between
  `beginEdge` and `endEdge`, as C's `emit_end_edge` does. A renderer no longer
  draws them itself, and it draws the spline in `beginEdge`. Versions up to 2.21
  sent no edge label, so a renderer written for them that draws labels itself now
  gets each one twice, and one that draws its spline in `endEdge` gets the labels
  first. The types guide lists what to change. This ships in a minor version: no
  member or parameter changes, which is what the rule above calls breaking (AD-4
  of `plans/issue-426-public-types/decisions.md`). The rulings do not say whether a
  change to the order of calls is breaking.

This accepts the objection under Alternatives considered that publishing the model
would freeze the port's internals. It does: a change to a field of one of these
types, engine records such as `CircoCData` included, now needs a major version
where C's own change would not. `readGraph` is still the way to read a graph.

Reversible until a release carries it. After that, removing one of these exports
needs a major version. Sending the edge labels cannot be taken back quietly
either: a renderer that has followed the guide would then draw no edge label.
