<!-- SPDX-License-Identifier: EPL-2.0 -->

# T1: comment the undocumented interface members

## Context

Once the 19 types are exported (T3), typedoc's `notDocumented` check applies
to them. The planning prototype found 42 members or types without a comment.
41 are here; the 42nd, `Expectation`, is T3's
([AD-4](../decisions.md#ad-4-comments-go-on-interface-members-and-the-export-statement)).

## Task

First commit this brief: `docs(mission): add issue-407 brief`.

Then add a TSDoc comment to each of these. Change no token outside comments.

| File | Members |
|---|---|
| `src/errors.ts:102` | `DotEngineErrorOptions.context` |
| `src/gvc/context.ts:177` | `LayoutEngine`: `layout`, `cleanup` |
| `src/gvc/context.ts:64` | `RendererPlugin`: `endGraph`, `endLayer`, `endPage`, `beginNode`, `endNode`, `beginEdge`, `textspan`, `ellipse`, `polygon`, `bezier`, `polyline`, `comment`, `beginLabel`, `endLabel`, `beginCluster`, `endCluster` |
| `src/async/sanitize.ts:43` | `SvgParserLike.parseFromString` |
| `src/xdot/types.ts` | `XdotRect` + `w`, `h`; `XdotPolyline` + `pts`; `XdotText` + `align`, `width`, `text`; `XdotFont` + `size`, `name`; `XdotImage` + `pos`, `name`; `XdotLinearGrad` + `stops`; `XdotRadialGrad` + `r0`, `r1`, `stops` |

- In `src/async/sanitize.ts`, the comment on `SvgParserLike` links to
  `scrubSvgString`, which no entry exports, so typedoc would warn. Use a plain
  code span or say what `renderSvgInto` uses the parser for. Leave
  `SvgSerializerLike` alone.
- State what the code does. Read the callers before you write:
  `src/gvc/device.ts` for `RendererPlugin` (order, optional methods, units),
  `src/xdot/parse.ts` for `Xdot*`. Give units (points), the y direction (up),
  and whether `w`/`h` are semi-axes or sizes; they differ between an ellipse
  and an image.
- Cite C with `@see`: `lib/gvc/gvplugin_render.h:gvrender_engine_s`,
  `lib/gvc/gvplugin_layout.h:gvlayout_engine_s`, `lib/xdot/xdot.h:xdot_rect`
  and its neighbours.

## Read-set

`src/gvc/context.ts:54-182`, `src/xdot/types.ts:1-110`,
`src/async/sanitize.ts:42-50`, `src/errors.ts:100-124`,
`~/git/graphviz-16.1.3/lib/gvc/gvplugin_render.h:25-60`,
`~/git/graphviz-16.1.3/lib/xdot/xdot.h:44-105`.

## Write-set

The four files in the table, and this brief directory (first commit).

## Acceptance criteria

- Given base and head bundles, when their sha256 are compared, then all three
  are equal.
- Given `git diff <base> -- src`, when read, then only comment lines change.
- Given T3's exports, when typedoc runs with `notDocumented`, then none of the
  41 is named (T3 confirms this).

**Quality bar:** gates 1 and 2. Files stay under 500 lines (`context.ts` is
at 410).
**Observability:** N/A — no new observable operations.
**Rollback:** Reversible.
**Commit:** `docs(T1): comment the types the public api names`
