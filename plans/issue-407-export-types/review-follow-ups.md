<!-- SPDX-License-Identifier: EPL-2.0 -->

# Follow-ups from the review of #407 (not posted)

The review session could not post to GitHub. These are drafts for the
maintainer to post, change or drop.

## Comment for #426

**Question 1, `renderEdgeLabels`.** `RendererPlugin.endEdge` is where an edge's
labels are emitted, and the built-in renderers do it with `renderEdgeLabels`
(`src/gvc/edge-labels.ts`). No entry exports that function, so a renderer written
outside the package gets no `textspan`, `mapLabel`, `attachmentPolyline` or
anchor call for an edge label. It has to draw the labels itself from `e.info`.
The comments and the types guide now say so. Exporting it would be a new runtime
export, like the `const enum` values. The alternative is to have `device.ts`
call it for every renderer, as C's `emit_end_edge` does.

**Question 2, the interfaces a caller implements.** The question names only the
model types. It applies to the other exported types too, above all
`RendererPlugin`, `LayoutEngine` and `SvgParserLike`: a new required member, or a
changed parameter, breaks whoever implements them. Does that need a major
version?

## New issue, label `follow-up`: GvcContext debug options do nothing

No C function: this is the port's own `src/debug.ts`.

`new GvcContext(measurer, { debug })` accepts `DebugOptions`, and `GvcContext`
stores it. Nothing in `src/` reads it: no code tests a flag, builds a
`DebugRecord` or calls `emit`. A caller who sets a flag gets no output and no
error. #407 exported the type, so this is visible in the public API; the comments
and the types guide now say that the options have no effect.

Options:

- Implement the hooks: rank assignment, spline routing, unit conversion, the
  Mersenne Twister draws.
- Remove `DebugOptions`, `DebugRecord`, the constructor option and
  `GvcContext.debug`. The option and the property were already public, so this
  needs a major version.
