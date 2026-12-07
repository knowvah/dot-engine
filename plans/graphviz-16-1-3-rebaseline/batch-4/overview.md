# Batch 4 — registries, goldens, docs

T14 and T15 run in parallel (disjoint write-sets; T15 in a detached scratch worktree `$BASE/wt-t15`, or landed
sequentially by the orchestrator); T16 starts after T14 lands because the ledger counts depend on the accepted
registries.

| ID | Description | Agent | Writes | Depends On | Done |
|---|---|---|---|---|---|
| T14 | [Hand registries](T14-registries.md) | typescript-pro | `test/corpus/accepted-divergences*.json`, `test/corpus/engine-exclusions.json` | T13a, T13b | [ ] |
| T15 | [Goldens](T15-goldens.md) | typescript-pro | `test/golden/{refs/,refs-xdot/,known-failing.json,inputs/PROVENANCE.md}` | T13a, T13b | [ ] |
| T16 | [Docs](T16-docs.md) | orchestrator + documentation-engineer | `test/corpus/PARITY*.md`, `docs/known-divergences.md`, `docs-site/**/divergences*.md`, `docs/adr/000{3,4}-*.md`, `CLAUDE.md` | T14 | [ ] |
