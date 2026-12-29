<!-- SPDX-License-Identifier: EPL-2.0 -->
# T14b — test: catch docs that no longer match what dot-engine does

Asked for by the user on 2026-12-29, together with T14a; the order T6 to T9, then
T14b, then the tutorials was approved the same day.

## Task

T14a finds features that come and go. This finds features that **change**. As in
T14a, the docs follow the code: each message says to make sure that the change was
meant, and then what to correct.

- **Approved drawings.** The drawing of each sample is kept in
  `test/docs/approved/<page>/`. A drawing that changes fails the test, because the
  text beside it may be wrong now. `npm run docs:review` shows old and new side by
  side, with the text; `npm run docs:accept` keeps the new ones.
- **Tested claims.** `test/docs/claims/` pairs sentences from the pages with graphs
  that show that they are true. A claim fails when the behaviour changes, and also
  when its sentence leaves the page.
- **Known differences.** A claim can name the issue of a bug. It then fails when the
  bug is fixed, so that "Graphviz does, dot-engine does not yet" does not stay.
  Each issue in a `statusNote` of the catalog needs one.
- **Defaults.** Setting an attribute to the default in the catalog changes nothing.
- **Leftovers.** A word in code style is a feature, a value, a word of a sample, or
  in a short list.
- **Translations.** A translated page has the entries and anchors of the English one.
- `npm run docs:status`: the features with an open `docsTask`.
- `npm run docs:native`: samples and claims on the oracle. Local only.

## Write-set

- `test/docs/{approved-drawings,claims,defaults,leftovers,translated-docs}.test.ts`,
  `test/docs/{approved,claims}/`, `test/docs/samples.test.ts`
- `test/helpers/docs-*.ts`, `test/tools/docs-*.ts`
- `package.json` (four scripts), `docs-site/.vitepress/README.md`, `CLAUDE.md`
- `docs-site/docs/*.md` and the catalog, where a claim turns out to be wrong
- `plans/graphviz-docs/`

## Acceptance criteria

- Given a change in the code that moves something in a sample, then the test names
  the sample, and `docs:review` shows both drawings.
- Given a bug that is fixed, then the test names the sentence to correct.
- Given an edited sentence with a claim, then the test asks for the claim too.
- Given `npm test` on Linux, then the drawings pass there as well.

## Commit

`test(docs): catch docs that no longer match the drawings`
