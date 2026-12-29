<!-- SPDX-License-Identifier: EPL-2.0 -->
# Docs site: localization

English is served at the root (`/guide/…`); every other language lives
under its prefix (`/de/guide/…`). This file is for maintainers. It sits in
`.vitepress/` so that VitePress does not publish it and the completeness
check does not treat it as a page every locale must translate.

## How a language is registered

A language exists when `docs-site/.vitepress/locales/<prefix>.ts` exists.
`i18n.ts` discovers those modules at build time (`readdirSync` + native
`import()`, never `import.meta.glob` — see the header of `i18n.ts`), and
`config.ts` generates that language's nav, sidebar and switcher entry from
the module's `ui` labels. A locale module is data only: `label`, `lang`,
`ui` (nav/sidebar labels, including `englishOnly`), `components`
(Playground, gallery and stale-banner strings), and `pending` or `docs` (see
"Pages a language does not have yet"). Import nothing from it but
types — Node loads it directly.

## Adding a language

1. Translate every page of the English tree into `docs-site/<prefix>/…`
   (same relative paths). `conformance.md` and `divergences.md` are full
   translations of `docs/conformance.md` and `docs/known-divergences.md`,
   not `@include` wrappers.
2. Write `docs-site/.vitepress/locales/goldens/<prefix>.json`: a
   `"$showcase"` block (titles, intro and engine blurbs — see the key list in
   `copy-goldens.mjs`) plus one translated description per golden id.
3. Write `docs-site/.vitepress/locales/<prefix>.ts` **last**. Any file in
   `locales/` is registered immediately.
4. `npm test` lints every page of every registered locale
   (`test/docs/translation-lint.test.ts`): byte-identical code fences,
   prefixed internal links, a well-formed `sourceHash`, the same
   `<Playground>`/`<GoldenGallery>` tags, the locale's control names on
   pages that embed a component, and complete golden descriptions.

The prefix must be one of `ALL_LOCALE_PREFIXES` in `i18n.ts`.

## Adding or removing an English page

The English page set is the `docs-site/` tree minus dot-directories,
`public/`, the locale directories and `TRANSLATABLE_EXCLUDES`. A new
hand-written English page therefore **fails the build for every
registered locale** until it is translated, because VitePress does not fall
back to English for a missing page — the language switcher would link to a
404. Either translate the page into every locale in the same change, or
delete a locale's module until it catches up.

## Pages a language does not have yet

A locale module can list directories in `pending`, such as `['docs/']`. The
build, the link lint and `docs:i18n-status` then accept that the locale lacks
those pages, and its nav links to the English ones and says so. The language
switcher of an English page would lead to a 404 there, so `theme/pending.ts`
goes to the start page of the language.

To add the docs to a language: translate `docs-site/docs/` into
`docs-site/<prefix>/docs/`, remove `docs/` from `pending`, and give the module
its `docs` labels (`DocsStrings` in `theme/docs-strings.ts`), all in one change.

## The Graphviz docs

The pages under `docs-site/docs/` describe the features in `catalog/`. How to
write one is in `plans/graphviz-docs/page-format.md`. `docs-pages.ts` finds the
pages, builds their sidebar, and gives each page the catalog entries it shows.
A new page needs no registration if its name is in `DOCS_GROUPS`.

The box under a live sample or the playground shows Graphviz's errors and warnings
(`theme/DrawMessages.vue`). Warnings show only after the reader changes something, so a
sample may warn on purpose.

### When a feature changes

The catalog maps each feature to the page that explains it (`topic`). The tests in
`test/docs/` compare it with the code. When one fails, first make sure that the
change in the code was meant. If it was, change the docs, not the code:

- **Added:** add an entry to the catalog, and write its entry on the page. To do
  the page later, open an issue and set `"docsTask": <its number>`; take that out
  when the page is done.
- **Removed:** take out the entry on the page, what else speaks of it, and the
  catalog entry. The message lists the places.
- **Changed:** correct the catalog entry (default, values, status) and the text.

Not every change is noticed: `feature-changes.test.ts` says what it cannot see.

### When a drawing or a sentence is out of date

- **A graph shows a new word** (`sample-texts.test.ts`): a live sample, or a `graphviz` or
  `dot` block in `docs/` or `guide/`. The words that a drawing shows are
  translated when the site is built. Add the word to `SAMPLE_TEXTS` in
  `sample-words/words.ts` and its translation to each `sample-words/<locale>.ts`, or to
  `KEPT` if it is a name or code.
- **A default or minimum is said in new words** (`default-words.test.ts`). Add it to
  `default-words/words.ts` and its translation to each `default-words/<locale>.ts`.
- **A drawing has changed** (`approved-drawings.test.ts`). Each sample has an approved
  drawing in `test/docs/approved/`. `npm run docs:review` shows old and new side by
  side, with the text; `npm run docs:review -- fonts` shows one page. If the change was
  meant, correct the text where it no longer fits, then run `npm run docs:accept`. Do
  the same after you add or edit a sample.
- **A drawing does not show what a reader sees** (the same test). It was drawn with an
  error, or its picture is not in the file. `docs:accept` keeps nothing then. What the
  samples need is set up in `test/helpers/docs-sample-assets.ts`.
- **A claim is not true any more** (`claims.test.ts`). `test/docs/claims/` has
  sentences from the pages, with graphs that show that they are true. Correct the
  sentence and its claim. When you write about behaviour, add a claim.
- **A bug is fixed.** A claim with `bug(<issue>, …)` fails then. Take out what the page
  says about the difference, and set the status in the catalog.
- **A default or a minimum has changed** (`defaults.test.ts`). Correct the catalog.
- **An unknown word** (`leftovers.test.ts`). A name in code style is no feature, and in
  no sample: correct it, or add it to the list in the test.

`npm run docs:status` lists the features whose docs are still to be written.
`npm run docs:native` compares samples and claims with native Graphviz. It needs the
oracle build, so it runs on the maintainer's machine only; run it when the oracle
changes.

## English-only pages

Generated reports (`parity*.md`, `engines.md`, `perf.md`) and the TypeDoc
`reference/` stay English. Every locale links to them unprefixed, and the
nav marks them with the locale's `englishOnly` label ("(Englisch)").
`showcase/` is generated per locale by `copy-goldens.mjs`.

## Keeping translations current

Each translated page carries front matter
`sourceHash: <sha256 of its English source>` (for `conformance.md` and
`divergences.md` the source is the file in `docs/`). Compute it with
`node scripts/i18n-hash.mjs <english path>`.

When the English source changes, the hash no longer matches: the build
still passes, and the page shows a banner linking to the current English
page. `npm run docs:i18n-status` lists, per locale, missing pages, stale
pages, pages without a hash, pages whose English source is gone, and golden
descriptions still in English. It always exits 0. To refresh a page,
re-translate it and update its `sourceHash`.

Golden ids added to `test/golden/manifest.json` after a locale shipped
fall back to English in that locale's gallery until translated;
`test/docs/goldens-i18n.test.ts` only requires the ids frozen when the
translations were completed.
