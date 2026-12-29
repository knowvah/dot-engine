<!-- SPDX-License-Identifier: EPL-2.0 -->
# T9 (#479) — docs: write the engines, output formats and unsupported-features topics

## Task

Write the topic pages for the layout engines and their settings, the output formats, and what is not supported, following the outline and the page format.

Each keyword gets its facts from the catalog, a short explanation in our own words, and a live sample. Where the Graphviz docs are wrong or silent, write what the code does. A keyword that dot-engine ignores or rejects says so in its entry.

## Notes for the executor

Page names come from `outline.md`; write only the pages it gives this task. Do not edit the catalog: if a fact is wrong, record it in the journal and let the lead fix it between tasks, because T6–T9 share those files. Adapt, do not paste: rewrite Graphviz's text for our reader and add the credit line where wording is kept.

One page lists what is not supported here: raster, PostScript and PDF output, GUI viewers, layout and rendering plugins, the C and scripting-language libraries, and the command-line tools we did not port. For each, name the alternative if there is one.

Link `guide/engines.md`, `guide/render-formats.md` and `guide/migrate-from-c-cli.md` instead of repeating them. Link the research papers; do not copy or translate them (their copyright is separate).

## Write-set

- `docs-site/docs/<topics listed for T9 in outline.md>`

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

`docs: write the engines, output formats and unsupported-features topics`
