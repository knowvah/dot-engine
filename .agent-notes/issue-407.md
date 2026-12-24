# issue-407 mission: observations (2026-12-22)

## Observation: which comment typedoc uses for a re-exported type
- **Context**: `Expectation` is declared in the generated `src/parser/dot.d.ts`, where a comment cannot be kept.
- **Finding**: typedoc 0.28.20 takes a comment on an `export type { X } from …` statement that exports only `X`. A comment on a specifier inside a shared `export type { A, X }` list is ignored (measured at planning). Interface members can only be commented at their declaration.
- **Impact**: a type from a generated file needs its own commented export statement in the entry.
- **Confidence**: High

## Observation: `intentionallyNotExported` takes `path:Name` and cannot go stale
- **Context**: `typedoc.json` lists the 21 types the #407 exports refer to that no entry exports (#426 asks about them).
- **Finding**: with `validation.notExported` on, typedoc warns about a referenced type that is neither exported nor listed, and also about a listed entry that is no longer needed. Removing one entry (`RenderJob`) made typedoc exit 4 and name that type.
- **Impact**: exporting a listed type means removing its entry in the same change. Exporting a type can expose the next layer: 21, then 10, then 17 types on this base. `test/docs/api-typedoc.test.ts` names them one layer at a time.
- **Confidence**: High

## Observation: `publicExports` calls a class exported with `export type` a value
- **Context**: a test in `test/docs/api-exports.test.ts` that `Node`, `Edge` and `IdMap` are type exports.
- **Finding**: `publicExports` (`test/helpers/api-docs.ts`) resolves the alias to the class symbol, whose flags include `Value`, so its `kind` is `'value'` even for `export type { Node }`. Its callers use `kind` only in failure messages.
- **Impact**: do not test "type only" with `kind`. The runtime export lists in `src/entry.test.ts` test it.
- **Confidence**: High

## Observation: the svg renderer draws an edge in `endEdge`, the xdot renderer in `beginEdge`
- **Context**: writing the `RendererPlugin` comments.
- **Finding**: `src/gvc/device.ts` calls `beginEdge` and then `endEdge` with no drawing call between them, unlike C, where `emit_edge` draws the spline through the renderer. Each renderer draws the spline and arrowheads itself. `beginLabel` and `endLabel` are never called.
- **Impact**: a custom `RendererPlugin` gets no `bezier` call for an edge; it must draw `e.info.spl` itself.
- **Confidence**: High

## Observation: nothing reads `GvcContext.debug`
- **Context**: review of the `DebugOptions` export.
- **Finding**: the constructor stores `options.debug`; no code in `src/` tests a flag, builds a `DebugRecord` or calls `emit`.
- **Impact**: setting a flag has no effect. The hooks need implementing, or the option removing.
- **Confidence**: High

## Observation: an outside renderer cannot emit edge labels as the built-ins do
- **Context**: review of the `RendererPlugin` export.
- **Finding**: `renderEdge` (`src/gvc/device.ts`) emits no label. Each built-in renderer calls `renderEdgeLabels` in `endEdge`, and no entry exports it.
- **Impact**: a plugin outside the package draws edge labels from `e.info` itself. `src/gvc/renderer-plugin.test.ts` pins this, so it changes if `device.ts` takes the call over.
- **Confidence**: High
