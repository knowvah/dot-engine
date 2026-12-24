# T14: input xdotversion (#384)

- **C (read-set):** plugin/core/gvrender_core_dot.c:293-355,514,544
- **Write-set:** src/render/dot/, with tests
- **Depends on:** —
- **Decisions:** [decisions.md](../decisions.md)
- **Observability:** N/A, no new observable operations.
- **Rollback:** Reversible.

## Acceptance

- Given versions 1.2, 1.4, 1.5, 1.6 and too-long text, then xdot and json equal native.
