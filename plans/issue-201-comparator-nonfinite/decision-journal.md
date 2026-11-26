# Decision journal: issue #201

| When | Task | Decision | Why | Evidence |
|---|---|---|---|---|
| 2026-11-26 | start | Base is `575c248b`, not `9007464d` | The brief's base is no longer on `chore/issue-queue` (the branch was re-signed and merged); the driver names `575c248b`. Line numbers in the brief still match the tree | `git merge-base 9007464d HEAD` is `98aa9373`; `grep -n` of the eight sites |
| 2026-11-26 | start | Oracle is the carried 16.1.2 build, not 16.1.1 | Queue rules and ADR-0004 (#297) outrank the brief. `harness/regen.sh` now names `graphviz-carried-1612`, `/tmp/ghl1612-carried-all` and the 16.1.2 `tests/`; a file outside any task's write-set, changed because the brief's oracle is retired | `oraclePreflight` ok for osage and sfdp; regenerated `1221.osage.{svg,xdot}` differ from the 16.1.1 refs only in the svg version comment |
| 2026-11-26 | start | Blind spot reproduced on the base | `harness/blind-spot.mts` on `575c248b`: 5 of 6 mutations pass, only xdot `inf`→`-inf` fails | probe output, as the README's evidence |
| 2026-11-26 | T1 | `compare-numeric.ts` holds `numDelta`, `tokenValue`, `extractNumbers`; compare-json imports them | AD-1, AD-2. Test written first (red: module missing). The token pattern is one module constant, read with `matchAll` | `compare-numeric.test.ts` 28 tests; `compare-json.test.ts` and `compare-json-nonfinite.test.ts` pass with no edit |
| 2026-11-26 | T2 | The six tolerance sites and both `extractNumbers` copies use the shared module | AD-3. Tests written first: 14 red on the base comparators (8 svg, 6 xdot), green after. Added beyond the brief's criteria: `viewBox`, `transform`, node `pos`, a tolerance-kept case per format, and a test that pins `parseNumber`'s out-of-scope behaviour (`cx="nan"` falls to the exact comparison; `cx="Infinity"` reaches `numDelta`) | `compare-svg-nonfinite.test.ts` 11 tests, `compare-xdot.test.ts` +9; `blind-spot.mts`: all six rows `pass false` |
| 2026-11-26 | T3 gate 1 | `npm run typecheck` exit 0 | | |
| 2026-11-26 | T3 gate 2 | `npm test` exit 0: 619 files, 15838 tests | Base 617 files, 15790 tests; +2 files, +48 tests, all this mission's | |
| 2026-11-26 | T3 gate 3 | `bash test/golden/gates.sh` 5/5 PASS | No pinned golden holds a non-finite value the old comparators hid (stop condition 3 not met) | |
| 2026-11-26 | T3 gate 4 | `npx vitest run test/corpus test/docs` exit 0: 27 files, 2893 tests | Equal to the base count | |
| 2026-11-26 | T3 gate 5 | n/a, `src/` unchanged | `git diff --name-only 575c248b..HEAD -- src` is empty | |
| 2026-11-26 | T3 gate 6 | Targeted survey: every row as expected; table below | Ids chosen by rescanning the 16.1.2 native xdot cache of every engine (`~/.cache/dot-engine/oracle/xdot-oracle`, newest signature per engine) for an `inf`/`nan` token outside a word: osage `1221`, `2721`, sfdp `2556`. `1332` has no entry in the 16.1.2 osage cache, so it is kept from the brief's list and rendered natively (non-empty, 5 non-finite clusters). `tree-share-examples-world` matches the scan on a hostname (`ns1.nan2.fr.uu.net` in a `HOST` attribute), not a coordinate, and is left out. json is added to the brief's two formats because compare-json's token pattern changed (AD-2). The svg cache (`oracle/<sig>`) is dot-only, so its having no non-finite token says nothing about the other engines | `harness/survey.sh 575c248b` |
| 2026-11-26 | T3 gate 6 | Load note | `uptime` read 10.9 one minute before the survey and 17.6 as it started. The survey is 12 single native renders, not a sweep; every native output is non-empty and none hit a timeout, and the osage xdot rows are byte-equal to the port, so the load did not touch a result | `uptime` output in the session |
| 2026-11-26 | T3 | sfdp `2556` head counts: svg 9, xdot 6, json 6, each equal to the base, no new diff path | The brief expected the count to move; it does not, because both sides print `pos="nan,nan"` for every node (equal under `numDelta`) and the remaining diffs are finite garbage: native's NaN→int `-4294967294` / `-4.295e9` against the port's 0 (`[graph]/bb[2..3]`, `[graph]/_draw_/op[2].filled_polygon[3..6]`; svg `@width`, `@height`, `@viewBox[2..3]`, `g[1]/@transform[2].param[1]`, `g[1]/polygon[1]/@points[3..6]`). `PARITY-sfdp.md` and the A6 acceptance are untouched | survey table |
| 2026-11-26 | T3 | Follow-up filed as #325 (plain and map comparators), label `follow-up`, not `queue:ready` | AD-4. No open `file-audit` ticket or issue covers these files (the defect is in test tooling, so there is no C function to name). Probes on the head changed AD-4's list: compare-plain (`numField`, `Number("nan")` and `Number("inf")` are both NaN) and compare-map (`compareCoords`) have the blind spot; compare-dot does not, because `numericFields` rejects a non-decimal token and the attribute falls to the exact string comparison | probes in #325's table |
| 2026-11-26 | T3 | Not surveyed: a row where the port prints a non-finite draw-op number against a finite native one | The old xdot comparator passed that case. Finding such rows needs the port's output for every id and engine, which is the full corpus survey the queue rules leave to the maintainer. Goldens and the corpus tests (gates 3, 4) hold none | queue rules, "Do not run the full corpus survey" |

## Gate 6 table (base `575c248b` comparators against head, same port/native pair)

| Engine | Id | Format | Bytes equal | Base | Head | Head paths not on base |
|---|---|---|---|---|---|---|
| osage | 1221 | svg | false | pass | pass |  |
| osage | 1221 | xdot | true | pass | pass |  |
| osage | 1221 | json | false | pass | pass |  |
| osage | 1332 | svg | false | pass | pass |  |
| osage | 1332 | xdot | true | pass | pass |  |
| osage | 1332 | json | false | pass | pass |  |
| osage | 2721 | svg | false | pass | pass |  |
| osage | 2721 | xdot | true | pass | pass |  |
| osage | 2721 | json | false | pass | pass |  |
| sfdp | 2556 | svg | false | fail, 9 diffs | fail, 9 diffs |  |
| sfdp | 2556 | xdot | false | fail, 6 diffs | fail, 6 diffs |  |
| sfdp | 2556 | json | false | fail, 6 diffs | fail, 6 diffs |  |

Tolerances are the walkers': 0.01 for osage, 0.5 for sfdp. "Bytes equal" compares the
port's text with native's; the svg and json texts differ in formatting the comparators
normalize (the svg version comment among them).
