<!-- SPDX-License-Identifier: EPL-2.0 -->

# Decisions: issue #426

## Rulings (maintainer, on #426)

1. Export all 48 types.
2. Adding a field is not breaking, and has a sensible default so that existing
   code still works. Renaming, deleting or retyping a field **is** breaking.
3. Export the values of `EmitState`, `ObjType`, `PenType`, `FillType`,
   `MapShape` and `LabelType`, so a renderer can compare against them.
4. `device.ts` calls `renderEdgeLabels` for every renderer, as C's
   `emit_end_edge` does. The built-in renderers stop calling it.
   `renderEdgeLabels` is not exported. Built-in output must not change.
5. For an interface a caller implements (`RendererPlugin`, `LayoutEngine`,
   `SvgParserLike`), a new required member or a changed parameter is breaking.
   New members are optional, with a sensible default when absent.

Nothing below reopens these.

## Auto-confirmed (unattended)

### AD-1: where each of the 48 is exported

Each type goes where the type that uses it is, as #407's AD-3 did. All are
`export type` except the six enums.

| Entry file | Types |
|---|---|
| `src/api/index.ts` (26) | `AttrMap`, `EdgeInfo`, `NodeInfo`, `EdgeList`, `Box`, `Point`, `Port`, `Spline`, `Bezier`, `LayoutParams`, `FontnameKind`, `RatioKind`, `RankTable`, `RankEntry`, `AdjMatrix`, `ArrowDrawOp`, `NodeAlgData`, `DotAlgData`, `NeatoAlgData`, `FdpAlgData`, `FdpDndata`, `CircoNData`, `CircoCData`, `TwopiAlgData`, `OsageAlgData`, `PatchworkAlgData` |
| `src/render/index.ts` (3) | `XdotPoint`, `XdotAlign`, `XdotColorStop` |
| `src/index.ts` only, types (13) | `AnyExpectation`, `ClassExpectation`, `EndExpectation`, `LiteralExpectation`, `OtherExpectation`, `ClassParts`, `ClassRange`, `RenderJob`, `ObjState`, `TextlabelT`, `TextSpan`, `DebugRecord`, `GVColor` |
| `src/index.ts` only, **values** (6) | `EmitState`, `ObjType`, `MapShape`, `LabelType`, `PenType`, `FillType` |

- **Sources that are easy to get wrong:** `CircoNData` and `CircoCData` come from
  `src/model/algData.ts`, not the same names in `src/layout/circo/`; `RenderJob`
  from `src/gvc/job.ts`, not `src/common/emit-types.ts`.
- `AttrMap` and `RenderJob` are classes: named, not constructed.
- `FontnameKind` is an `as const` object, not one of the six. Export its type
  only, and give its numbers in the comment and the guide.
- **Evidence:** with these exports typedoc reports no unexported type, and no
  name collides in the root entry.

### AD-2: the six enums stop being `const enum`

- **Decision:** `export const enum X` becomes `export enum X` for the six.
- **Evidence (planning: built `.d.ts` files in a consumer's `node_modules`):** a
  published `export declare const enum` fails with TS2748 under
  `isolatedModules`, a common setting where a bundler compiles the TypeScript,
  and with TS2475 when the enum is used as an object. A plain `enum` passes with
  `isolatedModules` on and off.
- **Cost:** none. The root bundle was byte-identical either way.
- **Rejected:** keeping `const enum` (the ruling's purpose fails for those
  consumers); `as const` objects (they retype `job.obj.pen`, and every use site
  would change).

### AD-3: built-in renderers draw an edge in `beginEdge`

- **Fact:** C's order is begin edge, spline and arrows, labels, end edge. In the
  port the svg and map renderers draw the spline or outline in `endEdge`, so a
  label call before `endEdge` would come too early.
- **Decision:** svg moves its edge drawing, and map its outline, to `beginEdge`,
  where the xdot renderer already draws. `renderEdge` keeps its reports in their
  order (`reportEdgeColors`, the style resets, `reportEdgeLabelColors`) and then
  calls `resetPenAfterArrows`, `renderEdgeLabels` and `endEdge`.
- **Evidence:** a prototype gave 0 differences. Its first version left the map
  outline in `endEdge`: `graphs/url.gv` then wrote label areas before the edge's
  area, and 30 more tests failed. Both renderers must move.
- **Rejected:** labels after `endEdge` (outside the svg group, unlike C); a new
  `edgeGraphics` hook (C's plugin interface has none).

### AD-4: the contract change ships as `feat`

- **Fact:** no version up to 2.21 sent edge labels to an outside renderer
  (`GvcContext.register` is public since 1.0.0), and 2.21.0 published
  `RendererPlugin` with a comment that tells it to draw them itself. Such a renderer
  now emits each label twice. One that draws its spline in `endEdge` gets the labels first.
- **Decision:** `feat`, with no `BREAKING CHANGE` footer. No member or parameter
  changes, which is what ruling 5 calls breaking, and the maintainer ordered this
  change without asking for a major version. The commit body, the guide and the
  comment on #426 say what such a renderer must change.
- **Rejected:** a major version on the mission's own judgment. The footer would
  publish one, and the rulings do not ask for it.
- **For the maintainer:** if this should be a major version, amend the commit
  footer before the branch merges.
- **Release notes (found in review):** `.releaserc.json` uses the default preset,
  which prints a commit's subject and its `BREAKING CHANGE` text, not its body. With
  `feat` the generated notes do not tell a plugin author what to change. Paste this
  into the GitHub release:

  > **Custom renderers (`RendererPlugin`):** the library now sends an edge's labels
  > to every renderer, between `beginEdge` and `endEdge`. If your renderer draws edge
  > labels from `e.info`, remove that, or each label appears twice. If it draws the
  > spline in `endEdge`, move that to `beginEdge`.

### AD-5: two files are split for the 500-line limit

- `src/gvc/device.ts` is at 510 lines and may not grow. `setEdgePen` and
  `renderEdge` move to `src/gvc/device-edge.ts`; `device.ts` re-exports
  `renderEdge`.
- `src/gvc/job.ts` is at 455 and needs about 80 comment lines. `ObjType`,
  `EmitState`, `MapShape`, `ObjState` and `createObjState` move to
  `src/gvc/obj-state.ts`; `job.ts` re-exports them, so no importer changes.
- Bodies move verbatim, as `renderer-plugin.ts` was split from `context.ts`.
- **Rejected:** shorter comments to fit (typedoc needs one on every member).

### AD-6: comments, and the generated parser types

- **Decision:** comment every member in
  [undocumented.txt](harness/undocumented.txt) at its declaration. The 11 members
  of the `*Expectation` types are declared in the generated, uncommitted
  `src/parser/dot.d.ts`; list them in `intentionallyNotDocumented` in
  `typedoc.json` and describe them in the guide. `ClassParts` gets a comment on
  its own export statement, as `Expectation` has.
- **Evidence:** `@property` tags on an export statement do not reach the members.
  With the list typedoc is silent on them, and it warns about an entry that is
  not needed.
- **Rejected:** turning `notDocumented` off; wrapping peggy's types in our own.

### AD-7: docs change in prose and tables only

No fence is added, changed or removed, so no locale page changes
(translation-lint compares fences; stale prose is #406). As #407's AD-5.

### AD-8: where the compatibility rule is written

- Rulings 2 and 5 go in `types.md` as one section, in one sentence in the README's
  semver note, and in a dated ADR-0007 amendment that closes its "Open" item.
- **Not ruled:** a new enum member or union variant. The docs say nothing about
  it, and T6's comment on #426 mentions it.

## Operational readiness

- **Observability:** N/A. A library with no service; no new operation.
- **Rollback:** Reversible until a release carries it. After that, removing an
  export needs a major version; the ruling accepts that. Taking the edge-label call
  back would leave a renderer that followed the guide without edge labels.
- **Scale:** the root bundle grows by about 2 kB (enum objects). No new work per
  edge: the label call moves.
- **On-call:** N/A. The likely failure is an outside renderer drawing labels
  twice; the guide names the fix.
- **Compatibility:** additive exports; the edge contract changes (AD-4).
