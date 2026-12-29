<!-- SPDX-License-Identifier: EPL-2.0 -->
# T6 (#476) — docs: write the DOT language, nodes and HTML label topics

## Task

Write the topic pages for the DOT language, nodes and shapes, records, text labels, HTML-like labels and LaTeX math, following the outline and the page format.

Each keyword gets its facts from the catalog, a short explanation in our own words, and a live sample. Where the Graphviz docs are wrong or silent, write what the code does. A keyword that dot-engine ignores or rejects says so in its entry.

## Notes for the executor

Page names come from `outline.md`; write only the pages it gives this task. Do not edit the catalog: if a fact is wrong, record it in the journal and let the lead fix it between tasks, because T6–T9 share those files. Adapt, do not paste: rewrite Graphviz's text for our reader and add the credit line where wording is kept.

LaTeX math already has a guide page (#469); link to it instead of repeating it.

## Write-set

- `docs-site/docs/<topics listed for T6 in outline.md>`
- New files for samples with pictures and formulas:
  `docs-site/.vitepress/{sample-images,theme/sample-images,theme/sample-math}.ts`,
  `docs-site/public/img/key.svg`, `packages/mathjax/test/docs-samples.test.ts`
- `test/docs/samples.test.ts`, for the sizes of the pictures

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

`docs: write the DOT language, nodes and HTML label topics`
