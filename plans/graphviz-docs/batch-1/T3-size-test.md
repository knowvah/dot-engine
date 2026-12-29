<!-- SPDX-License-Identifier: EPL-2.0 -->
# T3 (#472) — docs: test that the site can hold the new pages in 24 languages

## Task

The new docs add about 50 pages in 24 languages. Before writing them, measure what that does to the site with generated placeholder pages of realistic length and sample count.

Baseline on 2026-12-28: `npm run docs:build` takes 83 s, the output is 211 MB, and the English search index is 1.16 MB.

## Notes for the executor

Generate pages in a scratch copy of the worktree, not in the branch. Use 1,000–1,500 words and 8–12 `dot` blocks a page. Measure 25 % and 50 % of the page count first, in under a minute each if possible, and extrapolate; run the full count once to confirm. Check what makes up the current 211 MB before blaming the new pages.

The build maximum is a stop condition, so report it to the user if exceeded.

## Write-set

- `plans/graphviz-docs/findings/size-test.md`

## Read-set

- docs-site/.vitepress/{config,i18n}.ts
- .github/workflows/docs.yml

Needs: nothing. Decisions: [decisions.md](../decisions.md).

## Acceptance criteria

- Given the scratch copy, when the full page count is built, then all four numbers are in `size-test.md`.
- Given `git status` afterwards, then no generated page is in the branch.

Done when:

- Build time, output size, page count and the largest search index are recorded for the full page count.
- The numbers are compared with GitHub Pages' published limits, with a link to the source.
- If a limit or a 10-minute build is exceeded, the issue names the cause and the options.
- No placeholder page is committed.

## Quality bar, observability, rollback

Gates in [README.md](../README.md#quality-gates). Observability: N/A, no new
observable operations. Rollback: reversible, by reverting the commit.

## Commit

`docs(plans): record the docs size test`
