# T10: _background text under nop (xdotBB)

- **C (read-set):** lib/common/emit.c:3040-3190
- **Write-set:** src/gvc/emit-xdot.ts, with tests
- **Depends on:** T9
- **Decisions:** [decisions.md](../decisions.md)
- **Observability:** N/A, no new observable operations.
- **Rollback:** Reversible.

## Acceptance

- Given tests/xdot_slash_span.dot positioned by dot, when nop1 renders svg, then the text is drawn as native draws it.
