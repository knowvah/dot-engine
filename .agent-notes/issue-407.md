# issue-407 mission: observations (2026-12-22)

## Observation: which comment typedoc uses for a re-exported type
- **Context**: `Expectation` is declared in the generated `src/parser/dot.d.ts`, where a comment cannot be kept.
- **Finding**: typedoc 0.28.20 takes a comment on an `export type { X } from …` statement that exports only `X`. A comment on a specifier inside a shared `export type { A, X }` list is ignored (measured at planning). Interface members can only be commented at their declaration.
- **Impact**: a type from a generated file needs its own commented export statement in the entry.
- **Confidence**: High

## Observation: exporting a type can expose the next layer
- **Context**: `typedoc.json` once listed the 21 types that the #407 exports refer to. #426 exported them and removed the list.
- **Finding**: with `validation.notExported` on, typedoc names a referenced type that no entry exports. It names one layer at a time: 21, then 10, then 17 types on that base. All 48 are exported now.
- **Impact**: when `test/docs/api-typedoc.test.ts` names a type, export it, document it, and run the test again.
- **Confidence**: High

## Observation: `publicExports` calls a class exported with `export type` a value
- **Context**: a test in `test/docs/api-exports.test.ts` that `Node`, `Edge` and `IdMap` are type exports.
- **Finding**: `publicExports` (`test/helpers/api-docs.ts`) resolves the alias to the class symbol, whose flags include `Value`, so its `kind` is `'value'` even for `export type { Node }`. Its callers use `kind` only in failure messages.
- **Impact**: do not test "type only" with `kind`. The runtime export lists in `src/entry.test.ts` test it.
- **Confidence**: High

## Observation: each renderer draws an edge's spline itself
- **Context**: writing the `RendererPlugin` comments. Updated for #426.
- **Finding**: `renderEdge` makes no drawing call for the spline, unlike C, where `emit_edge` draws it through the renderer. The svg, map and xdot/dot renderers draw it in `beginEdge`; plain and json write the edges in `endGraph`. `beginLabel` and `endLabel` are never called.
- **Impact**: a custom `RendererPlugin` gets no `bezier` call for an edge's spline; it must draw `e.info.spl` itself. It does get the edge's labels (`.agent-notes/issue-426.md`).
- **Confidence**: High

## Observation: nothing reads `GvcContext.debug`
- **Context**: review of the `DebugOptions` export.
- **Finding**: the constructor stores `options.debug`; no code in `src/` tests a flag, builds a `DebugRecord` or calls `emit`.
- **Impact**: setting a flag has no effect. The hooks need implementing, or the option removing.
- **Confidence**: High
