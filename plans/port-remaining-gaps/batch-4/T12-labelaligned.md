# T12: labelaligned (#254)

- **C (read-set):** lib/common/emit.c:2693, plugin/core/gvrender_core_svg.c
- **Write-set:** src/gvc/, src/render/svg*.ts, with tests
- **Depends on:** —
- **Decisions:** [decisions.md](../decisions.md)
- **Observability:** N/A, no new observable operations.
- **Rollback:** Reversible.

## Acceptance

- Given labelaligned=true, then the svg path id and textPath equal native, with layers too.
