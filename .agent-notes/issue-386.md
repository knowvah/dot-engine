# issue-386 mission: observations (2026-12-15)

## Observation: translation-lint compares fences with the current English page, stale or not
- **Context**: editing English guide fences for #386 without translating the locales.
- **Finding**: `checkFences` (`test/helpers/docs.ts`) compares every locale page's fences with the current English page, whatever its `sourceHash` says. Any English fence edit fails `npm test` for all 23 locales until their fences change too. `plans/issue-386-api-docs/harness/mirror-fences.mjs <base-sha> [page …]` rebuilds each locale copy from its base version with only the English fence changes (LCS over info+body; replace in place, insert after the preceding fence, delete), leaves prose and `sourceHash` alone, self-checks the prose, and is idempotent. Forced over all 17 guide pages with no English change it writes nothing (byte-exact round trip).
- **Impact**: an English-only docs change that touches a fence needs the mirror (or a lint change, offered in #406).
- **Confidence**: High

## Observation: esbuild keeps JSDoc placed before an emitted class member
- **Context**: #386 gate 5 required bundles byte-identical to the base after comment-only `src/` edits.
- **Finding**: esbuild 0.28.1 (non-minified `build:js`) keeps a `/** … */` directly before a class field or method in `dist/*.js` (the base bundle has 413). Comments on interfaces, type aliases, type annotations and abstract members are erased. typedoc accepts class-level `@property name - text` tags (several per line work) and attaches each to its member, and copies an implemented interface method's comment to a class method that has none. Both keep a class member documented without changing the bundle.
- **Impact**: a "comments only, bundles identical" change must not put JSDoc directly on emitted class members. Use `@property` on the class or document the interface.
- **Confidence**: High (diff of base/head bundles; typedoc JSON checked)

## Observation: `<!-- ts-check: … -->` markers gate the sample check
- **Context**: `test/docs/api-samples.test.ts`.
- **Finding**: a sample that imports `@knowvah/dot-engine…` in README or an English guide page must compile against `src/`. An HTML comment on the nearest non-blank line above the fence adjusts it: `prelude <ts>` (declarations put in front, one line) or `skip <reason>` (the reason is required). Markers go on English pages only; fences stay byte-identical for the locales. Indented fences in list items count (translation-lint's `openFence` rule).
- **Impact**: a new sample with placeholders (`g`, `dot`, a backend call) needs a prelude marker or real declarations.
- **Confidence**: High

## Observation: rerunning mirror-fences.mjs after more English fence edits can move locale fences
- **Context**: review fixes for #386 edited two English fences on api.md and types.md that the mission had already mirrored.
- **Finding**: `mirror-fences.mjs <base>` rebuilds each locale page from the base, and its LCS pairing of base fences to current fences changed once `GvError`'s fence changed. On locale `types.md`, fences moved relative to prose (for example `TextVariantFlags` and the error-class fences), although the prose self-check passed. When a page's locale copies already hold mirrored fences, replacing each changed fence block byte for byte in place (old block → new block, found exactly once per locale page) gives an insertions-only diff.
- **Impact**: after the first mirror, run it again only on a page whose fences have not yet been mirrored. Otherwise, replace in place and check `git diff` on a locale page.
- **Confidence**: High
