<!-- SPDX-License-Identifier: EPL-2.0 -->
# Decision journal

| When | Batch/Task | Decision or event | Reason |
|------|------------|-------------------|--------|
| 2026-12-28 | Start | Ran the brief in its worktree, `~/git/knowvah/dot-engine-graphviz-docs` | The brief is committed there, not in the main checkout |
| 2026-12-28 | B1 | Order: T4, T3, T1 | T3 measures pages with T4's samples on them; the overview asks for T4 first |
| 2026-12-28 | B1 | Commits are unsigned | Signing needs the user at the key. The user signs before pushing |
| 2026-12-28 | T4 | The samples also accept `nop`, `nop1`, `nop2` | `pos` and the label positions can only be shown with them |
| 2026-12-28 | T4 | Ids in each drawing get a prefix of their own | Two drawings on a page both had `l_0` as a gradient id, so one took the colours of the other |
| 2026-12-28 | T4 | `DotSample` is an async component in its own chunk; ligatures are off in the editor | Pages without samples do not load the engine; the code font drew `->` as one glyph |
| 2026-12-28 | T3 | **For the user:** 50 pages need `NODE_OPTIONS=--max-old-space-size=8192` for the docs build | Out of memory at the default heap; 25 pages still build. The file is in no write-set. See findings/size-test.md |
| 2026-12-28 | T3 | **For the user:** recommend `metaChunk: true` | Output 238 MB in place of 771 MB, against the limit of 1 GB |
| 2026-12-28 | T1 | Status is measured: each graph in `evidence.render` was drawn by native Graphviz and dot-engine and compared at 0.02 | A mention in the source is not proof |
| 2026-12-28 | T1 | `evidence.render` holds the engine, the format and the DOT text | The schema leaves the content open; this way anyone can repeat it |
| 2026-12-28 | T1 | Formats that dot-engine does not have are `throws`, though the error is a TypeError with ERR_INVALID_ARG_VALUE and not UNSUPPORTED_FEATURE | The closest of the five statuses; the note gives the code |
| 2026-12-28 | T1 | A colour scheme is one entry a family (`color:blues`), with its sizes in `values` | 265 entries would say the same thing |
| 2026-12-28 | T1 | `center`, `page`, `pagedir`, `showboxes`, `odb`, `truecolor`, `charset`, `fontpath` are `ignored` | They serve output or input that dot-engine does not have. SVG from native Graphviz does not change with them either |
| 2026-12-28 | T1 | Filed #484 to #498. The size of head labels beside `labelangle` was already #327 | The spec asks for an issue for each bug; no change in `src/` |
| 2026-12-28 | T1 | sfdp: `works`, with no render as evidence for the engine | Its positions differ from native in the last digits, which is the accepted drift |
| 2026-12-28 | B1 gates | typecheck 0; three shards 0 (20,111 tests); docs:build 0 in 59 s; i18n-status 0 missing, stale pages as in the baseline; only write-set files changed | `codeql:gate` runs before the hand-over |
| 2026-12-28 | T1 fix | Two `fix(T1)` commits corrected the engines, defaults or notes of 14 attributes; #499 filed | The comparison with graphviz.org in T2 showed the errors. Each was settled with the C source and drawings from native Graphviz |
| 2026-12-28 | T2 | 53 topics; every feature on exactly one page | Within "about 50" of decision 2. With the index, A–Z, tutorials and plugins pages the total is nearer 60, more than T3 measured |
| 2026-12-28 | T2 | Assets are matched by script: names in lists, front matter, code spans and golden inputs. At most three goldens a feature | Repeatable, and the smallest goldens are the most useful as samples |
| 2026-12-28 | T2 | The dot and neato guides were searched for keywords, not checked claim by claim | T6 to T10 check the claims they use; holes.md says so |
| 2026-12-28 | T2 | Proposed pilots: `cluster-edges` (simple) and `html-tables` (hard) | T5 asks for one of each |
| 2026-12-28 | T2 | T2 stays unticked | "The maintainer has reviewed the outline" is one of its criteria |
| 2026-12-28 | B2 gates | typecheck 0; three shards 0 (20,111 tests); docs:build 0; i18n-status 0 missing, 10 stale a locale as in the baseline; only write-set files changed | `codeql:gate` is recorded below |
| 2026-12-29 | B2 gates | `codeql:gate` on 774765d3: exit 0, 0 findings | The last gate before the hand-over |
| 2026-12-29 | B2 | **The user approved** the outline, the pilots `cluster-edges` and `html-tables`, an 8 GB heap for the docs build, and `metaChunk` | Answers to the four questions at the STOP |
| 2026-12-29 | B3 | The heap size goes in `docs:build` in `package.json`, for the `vitepress build` step only | It then holds for local builds and for the Docs workflow alike |
| 2026-12-29 | T5 | **The user agreed** to add `scripts/docs-i18n-status.mjs`, `test/docs/i18n-status.test.ts` and `test/docs/translation-lint.test.ts` to the write-set | The spec wants `docs:i18n-status` and the link lint to honour `pending`, but did not list the files that do it |
| 2026-12-29 | T1 fix | `ALIGN` and `VALIGN` of a TABLE do work, for a table with `FIXEDSIZE` in a larger cell. The catalog and holes.md said they never do | T5 read `htmltable.c:1521`. Native and dot-engine then agreed in all 24 graphs tried. graphviz.org was right |
