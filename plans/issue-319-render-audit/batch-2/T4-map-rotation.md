# T4: map areas follow `rotate=90`

Resolves #247. Decision: [AD-6](../decisions.md#ad-6-map-rotation).

## Context

`gvrender_ptf_A` (`gvrender.c:153-173`) swaps axes when `job->rotation`:
`AF.x = -(af.y + t.y) * s.x`, `AF.y = (af.x + t.x) * s.y`. `setup_page`
computes the rotated translation (`emit.c:1542-1547`) and, earlier in the
function (`emit.c:1505-1541`), the rotated page size and clip.
`mapTransform` (`src/gvc/anchor.ts:251`) applies the no-rotation branch;
`buildMapCtx` (`src/render/map.ts:541-550`) builds the unrotated
translation; `applyRotation` (`src/gvc/device-transform.ts:41`) ports the
rotation branch and has no caller.

## Task

1. Diagnose: instrument the carried oracle copy in `$TMPDIR` if needed
   (`.agent-notes/issue-175.md` has the `GVJ_t` offsets technique) and dump
   `job->rotation`, `translation`, `clip`, `canvasBox` for
   `harness/probes/dot-c247-rotate.gv` under `-Tcmapx`; compare with
   `buildMapCtx`'s values. Journal the artifact.
2. `MapCtx` carries `rotation`; `buildMapCtx` ports `setup_page`'s rotated
   clip and translation for the map device (`GVRENDER_Y_GOES_DOWN` branch);
   `mapTransform` calls `applyRotation` when rotated.
3. Check the rectangle writer prints the transformed corners as native does
   (native root rect `coords="155,-0,-0,83"`).
4. Tests: node polygon, edge polygon, root rect under rotate=90 and
   `landscape=true`, cmapx and imap, `_np` variants; rotate=0 unchanged.

## Write-set

`src/render/map.ts`, `src/gvc/anchor.ts`, `src/gvc/device-transform.ts`
(comment only: `applyRotation` gains a caller), new test
`src/render/map-rotate.test.ts`, existing tests that pin the unrotated
coords.

## Read-set

`emit.c:1505-1560` (`setup_page`); `gvrender.c:153-173`;
`plugin/core/gvrender_core_map.c` (`map_output_shape` rect branch);
`.agent-notes/issue-175.md`.

## Acceptance (Given/When/Then)

- Given `dot-c247-rotate.gv`, when rendered cmapx, cmapx_np, imap,
  imap_np, then 0 diff lines.
- Given the same graph with `landscape=true` instead of `rotate=90`, when
  rendered cmapx, then equal to native.
- Given `harness/reach-rotate.txt`, when rendered svg, cmapx, imap, then
  every row still equals native.

## Quality bar, observability, rollback

Exact-line assertions. Observability: N/A. Rollback: reversible.
