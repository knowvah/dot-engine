<!-- SPDX-License-Identifier: EPL-2.0 -->

# Decision journal: issue #360

| Date | Task | Decision / result | Evidence | Flag |
|---|---|---|---|---|
| 2026-12-14 | start | Base `9708ffec` is the tip at execution start. Both GVBINDIRs had `config8`. Load ~450: gates 5 and 6 run anyway (README push-forward, short native runs). No maintainer comment on #360 changes a decision. | `gh issue view 360`, `uptime` | |
| 2026-12-14 | T1 | Refs captured from the carried oracle: 4 files, exit 0, empty stderr. Tests passed at once: they pin behaviour that is already correct, so there was no red step. `src/` diff is comment lines only. | `draw-replay.test.ts` + `src/gvc` 47 files, 1291 tests; typecheck 0 | |
| 2026-12-14 | T2 | Bullet deleted in English and 23 locales at the planned lines (24 files, deletions only); `grep -rln xdotBB docs docs-site` empty; `sourceHash` untouched. Outside the write-set: removed the hand-seeded `emit_xdot#native-crash#1` row from `test/corpus/failure-sites.json` and its `SEEDED` entry, because it still claimed native segfaults and the scanner keeps hand-seeded rows forever. Follow-up #399 filed (no audit or issue covered `init_nop`). #319 verdicts posted. #357 comment posted after gate 6, with the head result. | `test/docs` 7 files, 2621 tests; `failure-sites` tests 62 pass | outside write-set |
| 2026-12-14 | T3 | Gates: typecheck 0; `npm test` 699/18313; `gates.sh` 5/5; corpus+docs 30/2998; bundles byte-identical, bytediff 1960 identical; gate 6 0 diffs on head and base (112 each). | `$TMPDIR/i360x/` | |
| 2026-12-14 | review | `/code-review` of `9708ffec..HEAD`: verdict APPROVE, 9 Suggestions, all checked against the source and fixed, 0 refuted; 12 findings scored below 25 and dropped. Outside the write-set: `test/golden/inputs/PROVENANCE.md` (stale segfault claim, two table rows) and two older agent notes marked as 16.1.2. Gates after the fixes: typecheck 0; `npm test` 699/18313; `gates.sh` 5/5; corpus+docs 30/2998; head bundle byte-identical to base, bytediff 1960 identical; gate 6 112/112 SAME at load ~400. | `$TMPDIR/i360r/` | outside write-set |
