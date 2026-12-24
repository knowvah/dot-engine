# T9: Nop state, init_nop, engines nop/nop1/nop2, option nop 1|2|3 (#399)

- **C (read-set):** lib/neatogen/neatoinit.c:263-600, neatosplines.c Nop sites, ortho.c:1191, stuff.c:108,271,289
- **Write-set:** src/layout/neato/, src/gvc/context.ts, src/render/public.ts, src/async/, with tests
- **Depends on:** —
- **Decisions:** [decisions.md](../decisions.md)
- **Observability:** N/A, no new observable operations.
- **Rollback:** Reversible.

## Acceptance

- Given a positioned graph, then nop, nop1, nop2 and nop:1|2|3 equal native.
- Given a node without pos, then RenderError RENDER_ERROR.
- Given fdp with nop:2, then the option is ignored.
- Given a throw, then Nop is 0 for the next render.
