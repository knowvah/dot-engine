<!-- SPDX-License-Identifier: EPL-2.0 -->
# T7 (#477) — docs: write the edges, arrows, ports and routing topics

## Task

Write the topic pages for edges, arrowheads, ports, edge labels and edge routing (`splines` and what depends on it), following the outline and the page format.

Each keyword gets its facts from the catalog, a short explanation in our own words, and a live sample. Where the Graphviz docs are wrong or silent, write what the code does. A keyword that dot-engine ignores or rejects says so in its entry.

## Notes for the executor

Page names come from `outline.md`; write only the pages it gives this task. Do not edit the catalog: if a fact is wrong, record it in the journal and let the lead fix it between tasks, because T6–T9 share those files. Adapt, do not paste: rewrite Graphviz's text for our reader and add the credit line where wording is kept.

`weight` differs by engine and by neato `mode`; show it.

## Write-set

- `docs-site/docs/<topics listed for T7 in outline.md>`

## Read-set

- plans/graphviz-docs/{page-format,outline}.md
- plans/graphviz-docs/findings/holes.md
- catalog entries of these topics
- the assets those entries list

Needs: T5 (#475). Decisions: [decisions.md](../decisions.md).

## Acceptance criteria

- Given these pages, when `catalog-coverage.test.ts` runs, then no feature of these topics is missing.
- Given each sample, then it renders without error on its engine and passes the removal check.

Done when:

- Every catalog feature assigned to these topics has an entry.
- Every hole the report lists for these topics is filled.
- Every sample passes the sample test.
- Behaviour claims match a render or the C source.

## Quality bar, observability, rollback

Gates in [README.md](../README.md#quality-gates). Observability: N/A, no new
observable operations. Rollback: reversible, by reverting the commit.

## Commit

`docs: write the edges, arrows, ports and routing topics`
