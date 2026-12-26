<!-- SPDX-License-Identifier: EPL-2.0 -->

# T2: plain enums, and comments in src/gvc

## Task

1. Move `ObjType`, `EmitState`, `MapShape`, `ObjState` and `createObjState` from
   `src/gvc/job.ts` to `src/gvc/obj-state.ts` and re-export them from `job.ts`
   ([AD-5](../decisions.md#ad-5-two-files-are-split-for-the-500-line-limit)).
   `RenderJob` stays: three files augment it with `declare module './job.js'`.
2. `export const enum` becomes `export enum` for the six
   ([AD-2](../decisions.md#ad-2-the-six-enums-stop-being-const-enum)). Say why in
   one comment. Leave the other `const enum`s (`PackMode`, `ColorxlateResult`,
   `Bend`, vpsc's `Direction`) alone.
3. Comment the `src/gvc` members in
   [undocumented.txt](../harness/undocumented.txt): enum members, `ObjState`,
   `RenderJob`, and its `imageResolver` and `imageSizer` augmentations. One line
   each. State what the port does, with units (points, y up, inches, dpi), when
   the field is null, and whether a renderer may write it (`devscale` in
   `beginGraph`). Read who sets each field first.
4. `job.ts:354` links to `gvrenderTextspan`, which no entry exports, so typedoc
   warns. Use a code span.

## Read-set

`src/gvc/job.ts:1-235,274-455`, `src/gvc/context.ts:32-46`,
`src/gvc/image-resolver.ts` and `src/gvc/render-usershape.ts` (their
`declare module` blocks), `src/gvc/anchor.ts`, `src/gvc/device.ts:425-510`,
`~/git/sseely/graphviz-carried-1613/lib/gvc/gvcjob.h` (`obj_state_s`, `GVJ_s`).

## Write-set

`src/gvc/job.ts`, `src/gvc/obj-state.ts` (new), `src/gvc/context.ts`,
`src/gvc/image-resolver.ts`, `src/gvc/render-usershape.ts`.

## Acceptance criteria

- Given the T1 bundle and the T2 bundle, when `cmp` compares them, then either
  they are equal or the only difference is module order, and `compare.mjs`
  finds nothing.
- Given `tsc --noEmit`, when run, then it exits 0 with no importer edited.
- Given T5's exports, when typedoc runs, then no `src/gvc` member is named (T5
  confirms this).

**Quality bar:** gates 1 and 2. Each file stays within 500 lines.
**Observability:** N/A — no new observable operations.
**Rollback:** Reversible.
**Commit:** `refactor(T2): make the render enums plain and document them`
