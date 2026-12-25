# issue-426 mission: observations (2026-12-24)

## Observation: a published `const enum` fails for a consumer with `isolatedModules`
- **Context**: exporting the values of `PenType` and five other enums from the root entry.
- **Finding**: with `export const enum` in the shipped `.d.ts`, a consumer that sets `isolatedModules` gets TS2748 on each member access, and any consumer gets TS2475 when it uses the enum as an object. A plain `enum` compiles both ways. esbuild inlines the members of both kinds, so the bundle does not change until an entry exports them.
- **Impact**: an enum that an entry exports must be a plain `enum`. `npm run check:packed-types` compiles its consumer with and without `isolatedModules` to catch this.
- **Confidence**: High

## Observation: a comment on a re-exported type's members must be at their declaration
- **Context**: documenting the members of peggy's `*Expectation` types, declared in the generated `src/parser/dot.d.ts`.
- **Finding**: typedoc 0.28.20 ignores `@property` tags on an `export type { X } from …` statement. `intentionallyNotDocumented` in `typedoc.json` silences it for named members (`index.LiteralExpectation.type`), and typedoc warns about an entry there that is not needed.
- **Impact**: list generated members by name, and describe them in the guide. Do not turn `notDocumented` off.
- **Confidence**: High

## Observation: `ObjState` and `RenderJob` have fields that the port never sets
- **Context**: commenting every member.
- **Finding**: `ObjState.graphObj` is always null; `urlBsplineMapPts`, `tailEndMapPts` and `headEndMapPts` are always empty; `RenderJob.nodeId` and `edgeId` are always 0, `translation` stays (0, 0) and `zoom` stays 1. `RendererPlugin.beginLabel` and `endLabel` are never called.
- **Impact**: they are public now, so removing one needs a major version (ADR-0007). The comments say that they are not set.
- **Confidence**: High

## Observation: where a renderer draws an edge decides the label order
- **Context**: `renderEdge` (`src/gvc/device-edge.ts`) emits the labels between `beginEdge` and `endEdge`.
- **Finding**: a renderer that draws in `endEdge` gets the labels first. The map renderers' outline has to be in `beginEdge` too: otherwise `graphs/url.gv` writes the label areas before the edge's area.
- **Impact**: a new built-in renderer that draws edge by edge does so in `beginEdge`, and none calls `renderEdgeLabels`. The plain and json renderers write the edges in `endGraph`, so the order does not reach them.
- **Confidence**: High

## Observation: moving a renderer's drawing across a report changes the message order
- **Context**: review of the `beginEdge` move.
- **Finding**: `emit_once` prints an unknown color at its first resolve, and svg and xdot resolve while they draw. So `reportEdgeColors`, the style resets and `reportEdgeLabelColors` must run before `beginEdge` (`src/gvc/device-edge.ts`). The corpus has no edge that shows it; `a -> b [color="A;0.3:B;0.3:C", style=invisible]` does.
- **Impact**: when drawing moves, compare messages on edges with several unknown colors, not only on the corpus.
- **Confidence**: High

## Observation: an augmentation of `RenderJob` reaches a consumer only from an imported file
- **Context**: `declare module './job.js'` in `render-usershape.ts`.
- **Finding**: a consumer's compiler reads the augmentation only if a declaration file that the entry reaches imports the file that holds it. typedoc and the repo's own `tsc` see every file, so both hide the gap.
- **Impact**: declare a member of a public class in the class (`declare x?: T` emits nothing), and name it in `Members` in `test/tools/packed-types-check.sh`.
- **Confidence**: High
