<!-- SPDX-License-Identifier: EPL-2.0 -->
# T13 (#483) — docs(i18n): translate the new docs into the other 22 languages

## Task

Translate the new docs into the other 22 languages in batches of at most five, using the reviewed Spanish pages as the model:

1. de, fr, it, pt-br, nl
2. da, no, sv, fi, is
3. pl, cs, sk, hu, ro
4. ja, ko, zh-cn, zh-tw
5. ru, tr, et

Each language also gets its out-of-date pages refreshed. That finishes #311, #367, #405 and #406.

## Notes for the executor

One commit a language. The lead writes the locale module last, removing `docs/` from `pending`. Three agents a language with separate files and separate scratch directories; run the cross-locale contamination check described in the localization journal (batch 5). At most 15 agents at once, on Sonnet.

A language whose page fails the lint twice stays `pending`, is recorded in the journal, and the batch goes on.

## Write-set

- `docs-site/<locale>/docs/**`
- `docs-site/<locale>/{divergences.md,guide/*.md} (stale pages)`
- `docs-site/.vitepress/locales/<locale>.ts`

## Read-set

- plans/graphviz-docs/translation-notes.md
- docs-site/es/docs
- plans/docs-site-localization/translation-spec.md

Needs: T12 (#482). Decisions: [decisions.md](../decisions.md).

## Acceptance criteria

- Given each locale, then `docs:i18n-status` shows 0 missing and 0 stale.
- Given the final build, then its four numbers are added to `size-test.md`.

Done when:

- `npm run docs:i18n-status` shows no missing or stale page in any language.
- No language is marked English-only for Docs.
- The translation lint passes and no in-page link is broken.
- Build time and output size are within the limits set by the size test.

## Quality bar, observability, rollback

Gates in [README.md](../README.md#quality-gates). Observability: N/A, no new
observable operations. Rollback: reversible, by reverting the commit.

## Commit

`docs(i18n): translate the graphviz docs into <language>`
