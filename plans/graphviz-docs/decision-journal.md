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
| 2026-12-29 | T5 | **The user said** to write new files rather than add to existing ones | The docs code is in files of its own; the spec lists them |
| 2026-12-29 | T5 | An entry may hold a few keywords that belong together, one row each in the facts table | `html-tables` has 25 features; one heading each would hide how they work together. Every keyword keeps its anchor and a sample |
| 2026-12-29 | T5 | Each page gets only its own catalog entries, through `transformPageData` | The catalog is 440 KB, mostly evidence that readers do not see |
| 2026-12-29 | T5 | Samples are at most 12 lines of 41 characters, checked by a test | 41 is what the editor shows on a desktop; longer lines were cut off |
| 2026-12-29 | T5 | API, Conformance and Parity moved into one nav menu, "Reference" | "Docs (English)" did not fit. The nav was already too wide before: 1448 px in German, 1574 px in Romanian |
| 2026-12-29 | T5 | The language switcher goes to the start page of a language that does not have the page yet | VitePress links to the missing page, which is a 404 |
| 2026-12-29 | T5 | Labels of the facts table and the sidebar are translated by T12 and T13, not now | A locale with pending docs never shows them. A test requires them as soon as `docs/` is not pending |
| 2026-12-29 | T5 | Defaults that are phrases, such as "the table's CELLPADDING", stay English in translated pages | They come from the catalog. T12 decides whether that is good enough |
| 2026-12-29 | T1 fix | `TABLE ALIGN` is `partial`: #500, a nested table with `ALIGN=LEFT` that is not square has another width than in native. Defaults of `BALIGN` and `FIXEDSIZE` added | Found by looking at the drawings of the pilot page |
| 2026-12-29 | T5 | Every sentence about behaviour on the pilot pages was tested on native Graphviz and dot-engine | Three first drafts were wrong: who aligns the last line of a cell, who gets the extra space of a table, and `ALIGN=RIGHT`. The sample test cannot see this. page-format.md asks for it |
| 2026-12-29 | T5 | T5 stays unticked | "The maintainer has reviewed the look" is one of its criteria |
| 2026-12-29 | B3 gates | typecheck 0; three shards 0 (20,181 tests); docs:build 0 in 53 s, 103 MB; i18n-status 0 missing, 10 stale a locale as in the baseline; nothing under `src/` changed | An earlier run failed on a sample line one character too long; fixed, and all gates run again |
| 2026-12-29 | T4 | The Reset button on samples was Claude's addition, first written in the T4 spec on 2026-12-28; the maintainer did not ask for it. The maintainer approved it on seeing it | **The reason was not recorded at the time**, and is not guessed here. Only one detail has a recorded reason: Reset returns the focus to the editor, because the button disappears and keyboard focus was lost |
| 2026-12-29 | T5 | **The user approved** the look, entries that hold related keywords, and the "Reference" menu | Batch 3 is done; batch 4 may start |
| 2026-12-29 | B4 | T6 to T9 are written one after another, by the lead | The overview allows parallel work only if the user agrees; the user was not asked |
| 2026-12-29 | T14a | **The user asked for** tests that keep the docs up to date, and approved T14a: features that are added or removed. T14b (changed drawings and claims) is not approved yet | Built before the rest of T6, so that every page is covered from the start |
| 2026-12-29 | T14a | The catalog stays the only map from feature to page; `docsTask` is new in it | The pages, facts tables and index use it already |
| 2026-12-29 | T14a | The lists of features come from the code: a scan for attributes, tables for HTML and styles, the grammar for syntax | The grammar alone covers 26 of 543 features. The scan finds 157 of 187 attributes and three internal names, which are listed in the test |
| 2026-12-29 | T14a | A removed feature is found by drawing its graph in the catalog with and without it. Ten of those graphs were changed so that they show the feature, and drawn on native Graphviz too | Stronger than looking for the name in the code, and takes under a second |
| 2026-12-29 | T6 | Bugs found while writing, filed as #501, #502 and #503 | Cylinder with two outlines; `fontsize` below 1; `TITLE` and `TOOLTIP` together |
| 2026-12-29 | T14a fix | The graphs of `SUB` and `SUP` in the catalog now have all of the label in the element | Found by breaking `SUP` on purpose: in `x<SUP>2</SUP>` the tags also split the text in two, so the drawing changed without `SUP` doing anything |
| 2026-12-29 | T14a | Tested by breaking a copy of the code, one change at a time. New: an attribute, an HTML attribute, a grammar rule: all found. Gone: 7 HTML elements and 2 styles, all found; 142 of the 157 attributes that the scan saw then | A test of the docs that never fails would be worse than none. The 15 not found: `center`, `charset`, `notranslate`, `pagedir`, `showboxes` are ignored anyway; `bb`, `comment`, `head_lp`, `id`, `lp`, `tail_lp`, `tooltip`, `xdotversion`, `xlp`, `z` change nothing visible, and their names have other uses |
| 2026-12-29 | T14a fix | The scan also reads `head ? 'arrowhead' : 'arrowtail'`, and an attribute that is not ignored must be named somewhere in `src/` | Without these, 26 of the 157 were not found |
| 2026-12-29 | T14b | **The user decided** the order: T6 to T9 first, then T14b, then the tutorials | The samples still change until the pages are done |
| 2026-12-29 | B3 gates | `codeql:gate` on dde893e7: exit 0, 0 findings, 4 dismissed | Not recorded at the time |
| 2026-12-29 | T1 fix | `cylinder`, `fontsize`, `TABLE.TITLE` and `TD.TITLE` are `partial`, for #501 to #503; `imagepath` has no visible effect | Found while writing T6 |
| 2026-12-29 | T6 | A page whose samples show pictures or formulas imports `theme/sample-images` or `theme/sample-math` | The engine needs the size of a picture and a math renderer. MathJax then loads on the math page only |
| 2026-12-29 | T6 | **For the user:** the math page loads 2.8 MB (1.0 MB with gzip), 1 MB of it a font it does not use | The package leaves the font out in its own build. The site can do the same with a plugin in `config.ts`, which is not in the write-set |
| 2026-12-29 | T6 | The formulas in the samples are tested in `packages/mathjax/test`; the other tests draw them without a renderer | The types of MathJax do not compile in the root project |
| 2026-12-29 | T6 | `imagescale` is explained as `true` or nothing. `width`, `height` and `both` do not stretch the picture | The SVG has `preserveAspectRatio="xMinYMin meet"`, in native too. graphviz.org says that they stretch it |
| 2026-12-29 | T6 | Every sample and claim on the 17 pages was drawn by native and dot-engine. All drawings were looked at, and all pages opened in a browser | 123 samples drawn, no errors |
| 2026-12-29 | T7 | #504 filed: an arrow prefix without a shape (`half`, `o`) | Found by drawing 56 arrow names on native and dot-engine |
| 2026-12-29 | T7 | `samehead` takes the place of a port, and `concentrate` keeps edges with different labels apart in dot only | First drafts said otherwise; drawings showed it |
| 2026-12-29 | T7 | `label-position` now links to `edge-labels` | It was waiting for the page |
| 2026-12-29 | T8 | #505 filed: a default `layer` for nodes is ignored | Found by looking at the first drawing of the page on layers |
| 2026-12-29 | T8 | The page on node order tells readers to name the nodes in order, not to join them with invisible edges | Edges within a rank do not enforce an order: `flat_reorder` in `mincross.c` leaves the rank alone as soon as a node has such an edge coming in. Carried and pristine 16.1.3 and homebrew 16.1.2 agree in 10 graphs. **For the user:** this may be an upstream bug; nothing was filed there |
| 2026-12-29 | T8 | Layered samples set `bgcolor=transparent` | Each layer has its own white background, so a browser shows only the last one. Native does the same |
| 2026-12-29 | T8 | Text in `_background` is not drawn, in native neither (SVG, PostScript) | graphviz.org lists the command without saying so |
| 2026-12-29 | T8 | The colour schemes stand in seven entries of up to six, with one stripe each | 35 headings would say nothing more. The page carries the notice that the ColorBrewer licence asks for |
| 2026-12-29 | T8 | Five earlier pages now link to the new ones | They were waiting for the pages |
| 2026-12-29 | T9 | #506 filed: `start=random` gives the same drawing each time. New cases added to #492 (`samplepoints` with `overlap=voronoi`) | Found by drawing the settings on native and dot-engine, some 250 graphs |
| 2026-12-29 | T9 | The two sfdp samples that differ from native stay | Only the turn of the drawing differs, which is the accepted drift. The page says so |
| 2026-12-29 | T9 | `defaultdist` counts only with `mode=KK`; `linelength` below 60 is ignored, and only 0 means no limit; `sep` without a `+` does nothing with `overlap=false` | Drawings, `stuff.c:265`, `write.c:747` |
| 2026-12-29 | T9 | The 55 formats that are not available stand in four entries, by what to use instead | 55 headings would say the same |
| 2026-12-29 | T9 | Links to seven papers on the engine pages; nothing copied | Decision 5 |
| 2026-12-29 | T1 fix | `type:splineType` moved to `routing`, since `splines` uses it; `start` is `partial` with the default 1; notes of `defaultdist`, `samplepoints` and `vertices`; `cmapx_np` and `imap_np` have no visible effect | Found while writing T9. The outline follows |
| 2026-12-29 | T9 | **For the user:** `guide/render-formats.md` and `guide/migrate-from-c-cli.md` do not list `json0`, `cmapx-np` and `imap-np` | Not in the write-set, and in 23 translations |
| 2026-12-29 | T7 to T9 | All 36 pages opened in a browser: every sample drew, no errors, nothing wider than the page | T7 had not been opened before |
| 2026-12-29 | T14b | Approved drawings are SVG files, one for each sample, compared with the tolerances of the goldens. A hash of the sample tells an edited sample from a changed drawing | 336 files, 0.7 MB. They can be opened, and Git shows what changed |
| 2026-12-29 | T14b | Claims are lists of data, not test code, so that `docs:native` can put the same claims to native Graphviz | A claim that is only true of dot-engine is marked as a bug (with its issue), a bug shared with Graphviz, or on purpose |
| 2026-12-29 | T14b | Pages corrected because a claim failed: `\L` in tooltips, `labelloc` on clusters, `K` with `len` in fdp, `invisible` on edges, quotes around `node` in `packmode`, ports with `ortho`, the warning of twopi | All were tested by hand before; both programs agree with the new text |
| 2026-12-29 | T14b | **For the user:** #507, `ordering=out` keeps no order any more, in Graphviz since 16.1.1 too. In 150 random graphs, 0 were out of order in 15.1, and 86 are in 16.1.3 | Upstream commit 9fb21f570 in `flat_reorder`. dot-engine copies it. Nothing was filed upstream |
| 2026-12-29 | T14b | #508 filed: a negative `mindist` in circo. A comment on #497: the warning of twopi for an unknown root | Found by the tests of minimums and claims |
| 2026-12-29 | T14b | Tried on Linux x64 in a container: 577 of 577 passed, without the private packages. Tried with 11 planted changes in a copy of the code: 7 found | Of the other four, `linelength` led to a better claim, the smallest font of edges to the test of minimums; `MIN_SAMPLES` and circo's `MINDIST` in `blocks.ts` change nothing in a sample |
| 2026-12-29 | T1 fix | `Damping` and `voro_margin` have no minimum, that of `maxiter` holds in fdp only; a filled cluster is light grey by default, not black; `ordering` and `mindist` are `partial` (#507, #508) | Found by the tests of defaults and minimums; checked on native |
| 2026-12-29 | T9 fix | The labels in the last sample on links touched the arrows | Seen when the drawings were looked at once more. No test finds that |
| 2026-12-29 | CI | **The user asked for** the latest LTS of Node (26) everywhere; the package backfill workflow was still on 22 | Own commit, 7d712f21. `engines` stays at 22, it is for users of the library |
| 2026-12-29 | B4 gates | typecheck 0; three shards 0 (20,777 tests); docs:build 0 in 63 s; i18n-status 0 missing, 10 stale a locale as in the baseline; docs:native agrees; nothing under `src/` changed | After the last edit of a sample, test/docs, docs:native and docs:build ran again |
| 2026-12-29 | Math page | **The user approved** the change in `config.ts`: the default font of MathJax is replaced as in the build of the package. 2.8 → 1.8 MB, with gzip 1.0 → 0.7 MB | Own commit. The three samples were looked at in a browser |
| 2026-12-29 | T10 | Two tutorials with our own small examples. The material and the order are those of the guides; the text is new. Credit at the end of each | The figures of the guides are too large for a sample, or show C programs that readers do not know |
| 2026-12-29 | T10 | A large figure is a `graphviz` fence, drawn by dot-engine in the browser: one of our own in the dot tutorial, the database schema in that of neato. `test/docs/figures.test.ts` draws them | They are no live samples, so no other test covers them |
| 2026-12-29 | T10 | Written differently from the guides: `weight` does nothing in neato unless `mode=KK`; nothing on the command line, PostScript or fonts on disk | Checked on both programs; the rest does not exist in dot-engine |
| 2026-12-29 | T11 | No change in `i18n.ts`: `docs-pages.ts` has the sidebar entry already. JetBrains is left out | JetBrains Marketplace does not have the plugin. All npm packages are at 4.10.0; VS Code extension 1.9.0 is on both marketplaces |
| 2026-12-29 | T11 | Each setup on the page was tried with the published packages on Node 26: VitePress, Eleventy and markdown-it build the drawing; React, web component and explorer draw in Chromium | For Docusaurus only the remark plugin was run, not a whole site. The VS Code command was not run |
| 2026-12-29 | T14b fix | **Found by the user:** approved drawings that do not show what the page describes. All 354 were opened in a browser: 11 were wrong, 3 without the math renderer and 8 without their picture. They are drawn with MathJax now, and with the picture in the file | The site always showed both. The approval had been given although the missing renderer was known |
| 2026-12-29 | T14b fix | A sample that is drawn with an error, or with a picture that is not in the file, fails the test and cannot be accepted | So that this cannot be approved again |
| 2026-12-29 | T14a fix | `feature-changes.test.ts` failed in the CI of #510: two tests parse all of `src/` and passed the limit of 5 s. Each file is parsed once now, and the limit there is 60 s | With coverage, parsing takes about four times as long: 2 s here, more than 5 s in CI. The gates ran the tests without coverage |
