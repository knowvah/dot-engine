<!-- SPDX-License-Identifier: EPL-2.0 -->
# T12 (#482) — docs(i18n): translate the new docs into Spanish

## Task

Translate the new docs into Spanish. Spanish goes first because the maintainer reads it; the reviewed pages become the model for the other 22 languages.

Include the Spanish pages that are out of date today (#311, #367, #405, #406).

## Notes for the executor

**STOP after this task**: the user reviews the Spanish.

Record the terms and every correction the user makes in `translation-notes.md`; T13 depends on it. Lessons from the last translation mission: `{#id}` must end the heading line; one glossary for all parts of a language; "harness" is a test rig, not horse tack; use the language's own thousands separator. DOT code, keywords and attribute names are never translated.

## Write-set

- `docs-site/es/docs/**`
- `docs-site/es/{divergences.md,guide/*.md} (stale pages)`
- `docs-site/.vitepress/locales/es.ts`
- `plans/graphviz-docs/translation-notes.md`

## Read-set

- plans/docs-site-localization/translation-spec.md
- plans/docs-site-localization/decision-journal.md (lessons)
- docs-site/es/guide (terms and register: tú)

Needs: T10 (#480), T11 (#481). Decisions: [decisions.md](../decisions.md).

## Acceptance criteria

- Given `docs:i18n-status`, then `es` shows 0 missing and 0 stale.
- Given `translation-lint.test.ts`, then every `es` page passes.

Done when:

- Every page under Docs exists in Spanish and Spanish is no longer marked as English-only there.
- `npm run docs:i18n-status` shows no missing or stale Spanish page.
- The divergences page has every section of the English page, not only a fresh hash (#367).
- The translation lint passes and no in-page link is broken.
- The maintainer has read and approved the text.

## Quality bar, observability, rollback

Gates in [README.md](../README.md#quality-gates). Observability: N/A, no new
observable operations. Rollback: reversible, by reverting the commit.

## Commit

`docs(i18n): translate the graphviz docs into spanish`
