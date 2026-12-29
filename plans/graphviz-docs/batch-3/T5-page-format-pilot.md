<!-- SPDX-License-Identifier: EPL-2.0 -->
# T5 (#475) — docs: set the page format, index and navigation, with two pilot topics

## Task

Set the format every topic page follows, and prove it on two real topics, one simple and one hard.

- A keyword entry: name, what it applies to, engines, type, default, minimum, status, a short explanation, a live sample, related keywords. The facts come from the catalog, so they need no translation and cannot disagree with it.
- An A–Z index of every keyword, generated from the catalog.
- A "Docs" section in the navigation, on `/docs/`.
- A switch that lets a page be English-only in the languages that do not have it yet, so that languages can land one at a time.
- A credit line for text adapted from the Graphviz docs (EPL-2.0), and a note that the site is independent of the Graphviz project.

## Notes for the executor

**STOP after this task**: the user reviews the pilot pages.

Coverage is checked per topic page that exists, so batch 4 can land one topic group at a time; T10 turns on the check over the whole catalog.

English-only switch: `TRANSLATABLE_EXCLUDES` applies to every locale. Add a per-locale list of pending path prefixes to `DocsLocale` (`pending?: readonly string[]`), honoured by `assertLocaleComplete`, the link lint, `docs:i18n-status` and the nav (`englishOnly` label). T12 and T13 remove `docs/` from it, one locale at a time.

The "removing it must change the drawing" check needs an opt-out for keywords with no visible effect (`comment`, `xdotversion`): a `noVisibleEffect` reason in the catalog entry, never a skip list in the test.

Write `page-format.md` as the writing guide for T6–T11: entry markup, tone, sample limits (12 lines, one idea), link style, heading ids `{#name}` so anchors are the same in every language.

## Write-set

- `docs-site/docs/{index,a-z}.md and the two pilot topics`
- `docs-site/.vitepress/theme/{KeywordFacts,KeywordIndex}.vue`
- `docs-site/.vitepress/theme/{index.ts,strings.ts,custom.css}`
- `docs-site/.vitepress/{config,i18n}.ts`
- `docs-site/.vitepress/locales/*.ts (labels)`
- `docs-site/.vitepress/README.md`
- `test/docs/{catalog-coverage,samples}.test.ts`
- `test/docs/locale-complete.test.ts`
- `test/helpers/docs.ts`
- `plans/graphviz-docs/page-format.md`

Added with the user's agreement on 2026-12-29:

- `scripts/docs-i18n-status.mjs`, `test/docs/i18n-status.test.ts` and
  `test/docs/translation-lint.test.ts`, only to honour `pending`
- `package.json`, only the heap size of `docs:build`
- New files, so that the docs do not crowd others: `docs-pages.ts`,
  `theme/{docs-strings,use-keywords,pending}.ts` in `docs-site/.vitepress/`,
  `test/docs/pending-pages.test.ts`, and
  `test/helpers/{docs-samples,without-feature}.ts`

## Read-set

- plans/graphviz-docs/{outline,findings/size-test}.md

Needs: T2 (#474), T3 (#472), T4 (#473). Decisions: [decisions.md](../decisions.md).

## Acceptance criteria

- Given a catalog entry for an existing topic with no entry on its page, then the coverage test names it.
- Given a sample whose keyword does nothing and has no `noVisibleEffect`, then the sample test fails.
- Given locale `de` with `docs/` pending, then the build passes and its Docs link is unprefixed and marked as English.

Done when:

- Two pilot topics and the index are built and linked.
- A test fails when a documented feature has no entry, or an entry names no feature.
- A test renders every sample. For a keyword that works, removing it from the sample must change the drawing.
- The 23 existing languages still build and link to the English docs, marked as English.
- The maintainer has reviewed the look.

## Quality bar, observability, rollback

Gates in [README.md](../README.md#quality-gates). Observability: N/A, no new
observable operations. Rollback: reversible, by reverting the commit.

## Commit

`docs(site): add the page format, keyword index and two pilot topics`
