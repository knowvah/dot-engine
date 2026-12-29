<!-- SPDX-License-Identifier: EPL-2.0 -->
# T2 (#474) — docs: match existing documentation to each feature and report the holes

## Task

For every feature in the catalog, find what already documents it: graphviz.org pages, the PDF guides and man pages, the guide figures, our own guides, the showcase and the goldens. Mark each asset current, wrong or out of date.

Then read off the holes in both directions:

- a feature with no asset is **undocumented**
- an asset with no feature is **no longer supported**

From that, propose the outline of our own docs: about 50 topic pages arranged by what the reader wants to do, with every feature assigned to one topic. We do not follow graphviz.org's layout.

## Notes for the executor

**STOP after this task**: the user reviews `outline.md` before any page is written.

Known wrong pages, already evidenced in the graphviz.gitlab.io notes: `weight.md` (neato's default mode ignores edge weight), `cli/_index.md` (`-G/-N/-E` also override defaults declared later), `fillcolor.md` (mentions MIF output).

Use the evidence rule from that repo's `plans/site-review/decisions.md#d1`: no evidence means LOW confidence and report only. File nothing on any graphviz project.

PDFs: only the dot and neato guides are source material. The C library guides and man pages of unported tools are assets of features we do not have; list them once as a group.

## Write-set

- `docs-site/.vitepress/catalog/*.json (assets, topic)`
- `plans/graphviz-docs/findings/holes.md`
- `plans/graphviz-docs/outline.md`

## Read-set

- ~/git/sseely/graphviz.gitlab.io/{content/en,data,static/pdf} at docs/neatoguide-pages 6bf9190 (read-only)
- same repo 5c66f46 for HTML STYLE values
- its .agent-notes/guide-figures-2026-12.md
- docs-site/{guide,showcase}
- test/golden/manifest.json

Needs: T1 (#471). Decisions: [decisions.md](../decisions.md).

## Acceptance criteria

- Given the catalog, then no entry has a null `topic`.
- Given each `docs/attrs/*.md` page on graphviz.org, then `holes.md` or a catalog asset names it.
- Given `outline.md`, then each topic lists its feature ids and no id appears twice.

Done when:

- Every catalog entry lists its assets or is marked undocumented, and has a topic.
- Every graphviz.org attribute, type, shape, output and layout page is matched to a feature or listed as no longer supported.
- The holes report lists undocumented, no longer supported, and wrong or outdated, each with evidence.
- The maintainer has reviewed the outline.

## Quality bar, observability, rollback

Gates in [README.md](../README.md#quality-gates). Observability: N/A, no new
observable operations. Rollback: reversible, by reverting the commit.

## Commit

`docs(catalog): match assets to features and report the holes`
