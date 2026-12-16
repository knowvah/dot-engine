<!-- SPDX-License-Identifier: EPL-2.0 -->

# Decisions: issue #370

## Auto-confirmed (unattended)

Planned by `/plan-mission --unattended next` on 2026-12-15. Each decision takes
the planner's recommendation; the rejected options and evidence are kept for audit.

### AD-1: swap all four atan2 calls in concSlope, nothing else

- **Decision:** `mIn` and `mOut` and both fallbacks
  (`src/common/splines-path-shared.ts:76,78,83,85` at the base) call `libmAtan2`.
  No other `Math.atan2` call changes.
- **Evidence:** the maintainer's ruling on #370 (2026-12-12), quoted in the issue
  body: "use the correctly rounded `atan2` (`libmAtan2`) in `concSlope` ... every
  other `Math.atan2` call stays as it is."
- **Rejected:** only the two slope calls (the ruling names all four; the
  fallbacks are unreachable since graphviz!5212, but C keeps them, so the port
  does); a wider swap (the ruling forbids it).

### AD-2: one red-first unit test per call, expected values from the platform libm

- **Decision:** in `src/common/splines-path-shared.test.ts`, add a test per
  `concSlope` branch (both lists, no out, no in, neither) on inputs where
  `Math.atan2` and `libmAtan2` differ, so each test fails on the base and passes
  on the head. Expected values are literals from python3 `math.atan2` (the
  platform libm, which the file's existing block already uses), on inputs where
  python's value equals `libmAtan2`'s. The existing literals stay (they pass
  under the model: planning evidence).
- **Rejected:** relying on the 2764 file's smode test alone (it covers the
  `cnt > 0` branches only; the fallbacks have no reaching input); expected
  values computed by `libmAtan2` in the test (circular).
- **Evidence:** the issue's table (three inputs where V8 differs and libm equals
  the model); the existing convention at `splines-path-shared.test.ts:87-92`.

### AD-3: pin the 2764 file's smode slopes with toBe; keep the native values

- **Decision:** `NATIVE_SMODE_CONC_SLOPES` is asserted with `toBe`;
  `ULP_1_TO_2` goes (no other user: grep first). The values stay: re-measured on
  carried 16.1.3 they equal the 16.1.2 ones. Comments that name 16.1.2 or V8 for
  these values are updated to name carried 16.1.3 and the model.
- **Rejected:** keeping the one-ulp tolerance (the issue's criterion 2 asks for
  `toBe` where the model equals native, which it does on all three).

### AD-4: extend the existing fdp atan2 ledger bullet

- **Decision:** the bullet in `docs/known-divergences.md` that begins "**fdp can
  differ from native through host libm `cos`/`sin`.**" (line ~1855 at the base,
  "`atan2` at the cluster-port sites ... is computed correctly rounded") gains
  one sentence: dot's `conc_slope` (`splines.c`, `concentrate=true`, port
  `concSlope`) uses the same model since #370. Carried into the 23 locale pages,
  then `npm run docs:i18n-hashes`.
- **Rejected:** a new dot bullet (the criterion says "where they say which
  `atan2` calls are modelled", which is this bullet; a second bullet splits that
  list); also editing the 2764 paragraph at ~1544 (it is about the fallback's
  reach, not the model).

### AD-5: gate 6 reuses #378's harness and the concentrate id list

- **Decision:** bytediff on `dot` over the 22 manifest ids whose input sets
  `concentrate` ([harness/conc-ids.txt](harness/conc-ids.txt), chosen by
  scanning `test/corpus/corpus-manifest.json` inputs for `concentrate`, case
  folded), plus `plans/issue-378-concentrate-fixes/harness/concentrate-fuzz.mjs`
  (1400 graphs, `REGRESS: 0`). `conc_slope` is reached only from dot's
  `beginpath`/`endpath` under a merge, so no other engine runs it.
- **Rejected:** the whole corpus (queue rules reserve it for the maintainer).

## Planning evidence

- Native, lldb probe `plans/issue-301-conc-slope-fallback/harness/probe/conc-slope-trace.lldb`
  on `~/git/sseely/graphviz-carried-1613/build/cmd/dot/dot` (`GVBINDIR=/tmp/ghl1613-carried`), `-Txdot`:
  smode probe `-1.7532188303456131, -1.7806691510243731, -1.7806691510243731`;
  `2764` and `2764_1` `-1.2256343628802466` ×3; `2559` `-2.0799023150469882` ×3.
  Equal to the 16.1.2 values pinned in `conc-slope-2764.test.ts`.
- Temporary swap in the worktree (reverted, tree clean after): the two test
  files pass 25/25; with the smode check tightened to `toBe`, 12/12; the port's
  `concSlope` on `2559` returns `-2.079902315046988`, the same double as native's
  `-2.0799023150469882` (17-digit print). With `Math.atan2` the port gives
  `…877` (#301's note).

## Baseline

Gates 1-4 on `f117023d` at planning (2026-12-15), tree clean: 1 typecheck exit 0;
2 `npm test` 708 files, 18397 tests passed; 3 goldens 5/5 PASS; 4 corpus and docs
30 files, 2998 tests passed. Load 2-10 during the run.
