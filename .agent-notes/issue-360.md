<!-- SPDX-License-Identifier: EPL-2.0 -->

# issue-360: xdot text ops under graphviz 16.1.3

## Observation: xdotBB is reachable only under neato -n
- **Context**: Planning and executing #360 (text ops in a graph's `_background` and `_draw_`).
- **Finding**: `xdotBB` (`lib/common/emit.c:3110`) is the only code that builds a text op's span and fills `op->bb`, and its one caller is `init_nop` (`lib/neatogen/neatoinit.c:560`), which runs only when `-n` sets `Nop`. The port has no `-n` (`src/layout/neato/index.ts:182`).
- **Impact**: Until `-n` is ported (#399), no port path can draw an xdot text op or fill `op->bb`; `emitXdot` skipping text ops and `zeroBoxInClip` both match native 16.1.3 on every path the port has.
- **Confidence**: High

## Observation: the A13 ref's freed fill varies with native runs
- **Context**: Planning #360 ran the carried 16.1.3 oracle on `test/golden/inputs/draw-replay-a13.dot`.
- **Finding**: Native printed `polygon fill="red"` there, while `test/golden/refs/draw-replay-a13.svg` holds the freed read `fill=""`. The svg reads memory native has freed, so it changes from run to run.
- **Impact**: Regenerating refs with `test/golden/gen-svg-refs.ts` can break the A13 test's `expect(ref).toContain(FREED_FILL)` guard. Rerun native a few times and record the classes before you trust either output. #360's gate 6 leaves A13 out for this reason.
- **Confidence**: Medium (seen once at planning, not repeated)
