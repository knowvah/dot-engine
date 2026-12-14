# T4: postproc.c addXLabels, neatosplines.c spline_edges_, the routeSpline catches (#243, #245)

## Context

| C (16.1.2) | Text | Port | Probe / corpus | Child |
|---|---|---|---|---|
| `postproc.c:addXLabels` :478 :491 :504 :517, each followed by `continue` | `no position for edge with {label,tail label,head label,xlabel} %s` | `fillOne` / `fillEdge` `src/common/xlabels-place.ts:319-350` (no else branch; no `continue`) | `dot-c243-xlabel-nopos` (head label), `neato-c243-label-nopos` (label) | #243 |
| `neatosplines.c:spline_edges_` :622 (ortho) / :624 | `the bounding boxes of some nodes touch - falling back to straight line edges` / `some nodes with margin (%.02f,%.02f) touch - falling back to straight line edges` | `splineEdgesImpl` `src/layout/neato/splines.ts:783-792` (computes `legal`, falls back silently) | `osage-c245-arrows` (margin `3.20,3.20`), `sfdp-c245-2183` (ortho text); corpus: the osage arrows rows in #245 | #245 |
| `spline_edges_` :658 | `edge %s -> %s : set more than one spline…` | only under `Nop == 3` (`neato -n2` with splines) | — | verdict |
| `spline_edges0` :808 | `Orthogonal edges not yet supported` | inside `#ifndef ORTHO`; the oracle is built with ORTHO | — | not needed |
| `makeSpline` catch | port-only | `SplineHelper.tryRouteSpline` `splines.ts:486-503` | — | AD-4: remove |
| `genroute` catch | port-only | `routeMember` `src/layout/neato/multispline.ts:311-330` | `multispline.warn.test.ts` "a throw" cases (sites 2, 5) | AD-4: remove |

#243's mechanism (from the issue): C's `continue` skips the edge's later
label slots; the port visits them. Port both the warning and the `continue`
(AD-5); the issue's "Ruled out" says a skipped *set* slot after a failing one
leaves a zeroed `object_t` at the end of `objs` — probe that case (`label`
unset-position + `xlabel` set) against native and journal the result.
`%.02f` is C's two-decimal fixed format of `pmargin` (the `sep`/`esep`
expansion in points); `legal` false with no obstacles cannot print (C's
`if (obs)` guard: an empty-graph obstacle array is non-NULL when `edgetype >=
EDGETYPE_PLINE`, check `npoly == 0` behaviour against native with
`graph { splines=true }`).

## Task

Port the four `addXLabels` warnings with the `continue`, both `spline_edges_`
warnings at C's place (after `legalArrangement`, before routing), journal
:658 and :808, remove both catches (AD-4) and update their tests to expect
the throw (`InternalError` at `render`, or the raw throw at the unit level).

## Write-set

`src/common/xlabels-place.ts`, `src/layout/neato/splines.ts`,
`src/layout/neato/multispline.ts`, their tests, new sibling helpers.

## Read-set

`postproc.c:440-560`, `neatosplines.c:580-700,795-815`,
`src/common/xlabels-place.ts:300-360`, `src/layout/neato/splines.ts:470-510,
770-800`, `src/layout/neato/multispline.ts:300-335`, `src/render/public.ts:85-115`.

## Acceptance criteria

- Given `dot-c243-xlabel-nopos`, when rendered with dot, then stderr is
  exactly `Warning: no position for edge with head label hl` and the `ex`
  xlabel prints no line (C's `continue`).
- Given `neato-c243-label-nopos` under neato, then stderr equals native.
- Given `osage-c245-arrows` under osage and `sfdp-c245-2183` under sfdp, then
  the warning line equals native's (stdout of 2183/sfdp is a pre-existing
  difference; compare stderr only and journal stdout unchanged from base).
- Given a `routeSpline` that throws (mocked), when `makeSpline`'s or
  `genroute`'s port runs, then the throw propagates and no C message prints.

## Observability / rollback

N/A — stderr text; two catches removed (a port fault now surfaces as
`InternalError`). Reversible.
