<!-- SPDX-License-Identifier: EPL-2.0 -->

# Decision journal: issue #358

| Date | Task | Decision / result | Evidence | Flag |
|---|---|---|---|---|
| 2026-12-14 | start | Base `2c1e7dc8` unchanged; no new maintainer answer on #358; oracle `config8` present in both plugin dirs. Parallel plan: none, one session does all four tasks | `git log`, `gh issue view 358` | |
| 2026-12-14 | T1 | Done as planned. The blank/no-number split and the floor are in a helper, `scanRanksep`. Red first: 11 of the new cases failed on the base | `src/common`, `src/layout/dot`: 6015 tests green; no other test turned red | |
| 2026-12-14 | T2 | Done as planned. The fixture diff is the generator line and the two header lines. Red first: 6 | `src/util`, `src/common`, `src/render`, 2784: 5610 tests green | |
| 2026-12-14 | T3 | `margin=nan/inf` is a checklist line on #319 (the read is in `init_gvc`, next to an existing line on its hex values). The `%g` group scale is #393 | [comment](https://github.com/knowvah/dot-engine/issues/319#issuecomment-7712663713), #393 | |
| 2026-12-14 | T4 | Write-set grew by `.agent-notes/issue-162.md` and `issue-208.md`: both named `croundNarrow32` and said that `ranksep` is not saturated | notes | |
| 2026-12-14 | gate 1 | Pass | `npm run typecheck` exit 0 | |
| 2026-12-14 | gate 2 | Pass on the second run. First run: 18259 passed, 1 timed out at 5 s (`rtree-index`, load average 138; the timeout known from planning). The file passed alone (16 of 16), and the whole suite passed inside gate 3 | 18260 of 18260 | |
| 2026-12-14 | gate 3 | Pass | 5 of 5; goldens 253 | |
| 2026-12-14 | gate 4 | Pass | 2999 of 2999 | |
| 2026-12-14 | gate 5 | Pass. Waited 28 minutes for the load to fall below 12 | 1960 of 1960 identical, 0 capped | |
| 2026-12-14 | gate 6 | Pass, every cell as T4 lists it. Probes: base differs on 37 of 56, head on 0. `2783` and `2784` equal native on `dot`, `osage` and `patchwork`. Toward-native changes, all `osage`, diff lines base -> head: `2746` 2 -> 1, `2774` 3 -> 1, `2774_1` 3 -> 1, `2778` 3 -> 1. A diff of the two bundles' svg shows only the header lines moved there | `harness/probes.txt`, `harness/rows.txt` | |
| 2026-12-14 | gate 6 | Correction to `decisions.md`: the line left in `2746` is a font size of 3e26 (`toFixed` goes to exponent form), not a coordinate; noted on #319. The line left in the other three is an arrowhead point one double off: #394, mechanism not known. Both are on the base too | [comment](https://github.com/knowvah/dot-engine/issues/319#issuecomment-7713734816), #394 | |
| 2026-12-14 | review | 23 findings, all fixed, none refuted. The one behaviour change: a `ranksep` that only a subgraph declares is blank on the root (native 98 high, the port drew 116), in `ranksepText`. The rest are tests, comments, the harness's failure reports and the A10 text | `harness/probes-review.txt`; no corpus input declares `ranksep` in a subgraph only | |
| 2026-12-14 | review | Two older defects outside the write-set, mechanism confirmed in a patched bundle: the `int` products of a saturated `nodesep` wrap in `routespl.c:makeStraightEdges` and `position.c:make_LR_constraints` | #395, #396 | |
| 2026-12-14 | review gates | All pass again: typecheck 0; 18289 of 18289; goldens 5 of 5; corpus and docs 2999 of 2999; smoke 1960 of 1960 identical, 0 capped; probes 56 of 56 and 10 of 10 equal; every cell of `rows.txt` as before | | |
