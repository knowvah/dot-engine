<!-- SPDX-License-Identifier: EPL-2.0 -->

# T2: use `libmAtan2` at fdp's two port sites

**Agent:** inline. **Depends on:** T1 (`libmAtan2(y, x): number`).
**Commit:** `fix(T2): model libm atan2 at fdp's port sites`.

## Context

[AD-2](../decisions.md#ad-2-two-call-sites-fdps-port-sites-only): the ruling
limits the model to `lib/fdpgen/layout.c:getEdgeList` (`atan2(dy, dx)`, port
`src/layout/fdp/ports.ts:81`) and `lib/fdpgen/tlayout.c:initPositions`
(`alpha = atan2(T_Ht, T_Wd)`, port `src/layout/fdp/tlayout-init.ts:128`). The
`cos`/`sin` calls next to them stay `Math.cos`/`Math.sin`.

## Write-set

| File | Change |
|---|---|
| `src/layout/fdp/ports.ts` | line 81: `Math.atan2(dy, dx)` → `libmAtan2(dy, dx)`; import; `@see` already names `layout.c:getEdgeList` |
| `src/layout/fdp/tlayout-init.ts` | line 128: `Math.atan2(parms.Ht, parms.Wd)` → `libmAtan2(...)`; import |
| `src/layout/fdp/*.test.ts` | only a re-pin whose new value equals native (stop condition 5) |
| `src/layout/fdp/ports.test.ts` or the nearest existing fdp test | one test: an input whose layout now equals native (below) |

Temporary, reverted before the commit: logging at both sites for the reach probe
and AD-4 layer 3. Never commit it.

## Steps

1. Swap both calls. Run gates 1-4.
2. **Test:** pin one input whose fdp output now equals native and did not on the
   base. First choice `graphs-fdp` (`tests/graphs/fdp.gv`): #142 found its only
   difference to be one `atan2` call at `getEdgeList` (clusterA `bb` x0,
   native `3.1974e-14`, port `1.5987e-14`). Assert the native value read from the
   carried oracle's output, and say in the test which libm call it covers.
3. **AD-4 layer 3:** log `(y, x)` as hex at both sites on the head over tier A
   (below); run the pairs through `harness/atan2-native.c` and the model; journal
   the call counts per row and every call where they differ.
4. **Gate 5** (queue rules): bundles of the mission base and of the head,
   `npx tsx test/tools/bytediff.ts`, smoke list
   `~/git/knowvah/dot-engine/.claude/queue-smoke-ids.txt` (read-only). It contains
   `graphs-fdp` on every engine; its fdp outputs are expected to change to
   native's bytes, every other job to stay identical. Check each changed output
   against native.
5. **Gate 6** (below). Check `uptime` first; above 12, wait.
6. **conc_slope:** `gh issue list --state open --search "conc_slope in:title,body"`;
   if no open issue asks whether to extend the model to
   `lib/common/splines.c:conc_slope`, create one with labels `needs-ruling` and
   `follow-up`, first body line `C: lib/common/splines.c:conc_slope`, quoting the
   evidence from #209's last comment and naming `src/common/libm-atan2.ts`.
   Journal the issue number.

## Gate 6: targeted survey

Oracle: `ORACLE_DOT_BIN` with `GVBINDIR=/tmp/ghl1612-carried-all`
(`test/corpus/oracle-paths.mjs`). Run `oraclePreflight`
(`test/corpus/oracle-env.ts:148`) for `fdp` first; a missing `config8` is fixed
with `GVBINDIR=/tmp/ghl1612-carried-all <dot> -c`. Paths come from
`test/corpus/corpus-manifest.json` (`path` relative to
`~/git/graphviz-16.1.2/tests`).

**Tier A** (all three formats, `harness/compare.mjs`): `graphs-fdp`; every
`results[].id` of `test/corpus/attribution-fdp.json` (24, all
`drift-exonerated`); `tree-graphs-directed-clust`, `-clust1` … `-clust5`,
`tree-doc-dotguide-clust1`, `-clust2`, `-compound`. De-duplicate. Chosen
because they are the issue's table and the inputs #142 traced through these
sites.

**Tier B** (`CMP_FORMATS=xdot`): the fdp ids in `test/corpus/parity-fdp.json`
whose input matches `/subgraph\s+"?cluster/i` (278 at planning: `getEdgeList`
runs only for cluster ports) or `/\bpos\s*=|\bpin\s*=/` (245 more: the ellipse
site runs for two or more pinned nodes), filtered by the reach probe to the ids
that call either site at least once, minus tier A. Journal the candidate and
reached counts.

```
GVBINDIR=/tmp/ghl1612-carried-all node plans/issue-209-fdp-libm-atan2/harness/compare.mjs \
  $TMPDIR/issue209-base.mjs $TMPDIR/issue209-head.mjs <paths...>
```

**Pass:**

- Every scored row: `lost=0`; `structure=true` wherever it was on the base.
- `graphs-fdp`, `2183` and `tree-graphs-directed-clust1`: `head=0` on every
  scored format. #142 (on 16.1.0) traced exactly one differing libm call in
  each, an `atan2`.
- Every other changed row: `head ≤ base` (queue rules: accepted-row exception
  for `drift-exonerated` rows, toward-native exception otherwise). List the
  rows in the journal under "accepted-row changes" and "toward-native changes"
  with base and head counts.
- A row still differing from native: journal its first differing libm call
  class (`atan2` where Apple is not correctly rounded, or `cos`/`sin`), the
  evidence being layer 3's log and, for `cos`/`sin`, `harness`-style black-box
  calls of Apple's `cos`/`sin` on the logged arguments. Those rows stay accepted
  drift (ruling); T3's ledger text names them.

## Acceptance criteria

- Given the head, when `grep -n "Math\.atan2" src/layout/fdp/ports.ts src/layout/fdp/tlayout-init.ts`
  runs, then it finds nothing, and `libmAtan2` appears once in each.
- Given `tests/graphs/fdp.gv`, when the port renders fdp xdot, then it equals the
  carried oracle's bytes (new test).
- Given tier A's logged port-site arguments, when the model and `atan2-native`
  run on them, then every difference is journalled (expected: none).
- Given gates 1-6, when run, then all pass per the rules above.

## Observability requirements

N/A: no new observable operations.

## Rollback notes

Reversible: revert the commit; layouts return to `Math.atan2`'s.
