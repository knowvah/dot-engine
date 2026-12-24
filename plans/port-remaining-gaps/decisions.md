# Decisions (approved 2026-12-24)

1. **`-n`.** Add native's engines `nop`, `nop1`, `nop2`, and `nop?: 1 | 2 | 3` on `RenderOptions` (async inherits it).
   The option acts when the engine is neato, also through `layout=neato`. `layout="neato -n"` stays an error, as in native.
2. **`-y`.** `yInvert?: boolean` on `RenderOptions`, default false. `getLayout.yAxis` and `getDrawOps` are unchanged.
3. **State.** `Nop` and `Y_invert` are per-render state, restored in `finally`. fdp compound edges set `Nop` too.
4. **Missing position under nop.** Throw `RenderError` with `RENDER_ERROR`.
5. **Done means** the main functions match native directly and whole drawings match, both within 0.01. A larger
   difference is traced to a cause and documented.
6. **Delivery.** Five branches and worktrees. All PRs are staged together after everything passes. Merge 1-4 in any order, 5 last.
7. **`UNSUPPORTED_FEATURE`** stays exported until everything is supported.

Rollback: every task is Reversible (revert the PR). Observability: N/A, a library with no services; failures use the
existing error codes. Scale: `quadtree=none` is quadratic, as in C. Report bundle growth.
