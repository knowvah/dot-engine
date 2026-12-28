<!-- SPDX-License-Identifier: EPL-2.0 -->
# T10 (#480) — docs: write tutorials from the dot and neato user guides

## Task

Turn the material of the two Graphviz user guides, "Drawing graphs with dot" and "Drawing graphs with neato", into tutorials for our site: a first drawing, then building up to clusters, records, large layouts, edge lengths and overlaps.

The figures become live samples. A figure too large for a sample stays a static drawing made by dot-engine.

These two are the only PDFs we use. The others describe C libraries and tools that dot-engine does not have.

## Notes for the executor

`G4_lenwt` crosses edges with the default start; the converted guide sets `start=self`. Figures that depend on the random start need an explicit `start`.

## Write-set

- `docs-site/docs/<tutorials listed in outline.md>`
- `test/docs/catalog-coverage.test.ts (whole-catalog check)`

## Read-set

- ~/git/sseely/graphviz.gitlab.io/content/en/docs/guides at 6bf9190 (read-only)
- its .agent-notes/guide-figures-2026-12.md
- plans/graphviz-docs/page-format.md

Needs: T6 (#476), T7 (#477), T8 (#478), T9 (#479). Decisions: [decisions.md](../decisions.md).

## Acceptance criteria

- Given the whole catalog, then the coverage test passes without the per-topic limit.
- Given each tutorial sample, then it renders without error.

Done when:

- A reader who has never used DOT can go from a first graph to clusters and neato layouts.
- Every claim is checked against the current behaviour, not the guides' text.
- Every catalog feature now has an entry on some page, and the test checks the whole catalog.
- Credit is given to the guides' authors.

## Quality bar, observability, rollback

Gates in [README.md](../README.md#quality-gates). Observability: N/A, no new
observable operations. Rollback: reversible, by reverting the commit.

## Commit

`docs(site): add tutorials from the dot and neato guides`
