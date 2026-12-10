<!-- SPDX-License-Identifier: EPL-2.0 -->

# Mission: issue #209: a correctly rounded atan2 at fdp's port sites

## Objective

fdp's clustered drift starts where V8's `Math.atan2` and the oracle's macOS libm
return different last bits on equal arguments, at `lib/fdpgen/layout.c:getEdgeList`
and `lib/fdpgen/tlayout.c:initPositions` (#142). The maintainer's revised ruling
on #209 (Option 2): model `atan2` only, at those sites, as a correctly rounded
`atan2` derived from published algorithms; `sin`/`cos` stay unmodelled; never
disassemble or trace Apple's libm.

Done means: `src/common/libm-atan2.ts` returns the correctly rounded double
(proved on a fixture and a 100,000-input sample); both fdp sites call it;
`graphs-fdp`, `2183` and `tree-graphs-directed-clust1` equal native; every other
row measured in gate 6 is unchanged or closer to native, and the rows still
drifting are named; the ledger bullet says so in all 24 pages; a `needs-ruling`
issue asks about `conc_slope`; all gates green. Type `fix` (patch release).

**Planning finding:** macOS `atan2` is not correctly rounded everywhere (1 ulp
off on about 0.4% of random inputs; V8 is off on about 10%). The model is far
closer than V8, not exact. See
[AD-3](decisions.md#ad-3-correctly-rounded-on-every-input-no-hybrid).

**Out of scope:** `sin`/`cos` models; any other `Math.atan2` call (including
`normalize.ts:85` and `concSlope`); corpus and golden records (AD-6).

## Startup (every session and after every compaction)

1. Read `~/.claude/docs/reference/autonomous-execution.md` in full.
2. Follow the queue rules injected into the session; they override this brief
   where the two disagree.
3. Read this README, [decisions.md](decisions.md),
   [decision-journal.md](decision-journal.md), then the current batch overview.
   Check finished work with `git log --oneline e08b9daf..`.
4. Read `.agent-notes/issue-142.md` (trace recipe, the libm sample) and
   `.agent-notes/issue-301.md` (the conc_slope `atan2` observation).

## Branch and commits

- Branch `chore/issue-queue`, already checked out in the queue worktree. Create
  no branch; never merge `main` into it.
- **Base sha:** `e08b9daf448c9e10c2e366979c99ac57e67e91e6` (tip at planning). If
  the tip moved, use the tip at execution start and journal it.
- Per-task commits: first `docs(mission): add issue-209 brief` (this directory),
  then T1, T2, T3. Commit with `git -c commit.gpgsign=false commit -F <msgfile>`.
- **Finish:** T3 tags `issue-209/pre-squash`, runs `git reset --soft <base>`,
  and makes one commit (message in [T3](batch-2/T3-ledger-and-finish.md)),
  footer `Refs: #209`. Never push, rebase, sign, open a PR, or use `git stash`.

## Quality gates (in order; record each in the journal)

| # | Gate | Command | Pass |
|---|---|---|---|
| 1 | Types | `npm run typecheck` | exit 0 |
| 2 | Unit | `npm test` | exit 0 |
| 3 | Goldens | `bash test/golden/gates.sh` | 5/5 PASS (Gate 4 is a line ratchet) |
| 4 | Corpus + docs | `npx vitest run test/corpus test/docs`; after T3 also `npm run docs:i18n-status` | exit 0; `stale pages: 0` |
| 5 | Smoke bytediff | [T2 step 4](batch-2/T2-fdp-port-sites.md#steps) | only `graphs-fdp` fdp jobs change, to native's bytes |
| 6 | Targeted survey | [T2 gate 6](batch-2/T2-fdp-port-sites.md#gate-6-targeted-survey) | T2's pass rules |

Oracle (ADR-0004, carried 16.1.2): `~/git/sseely/graphviz-carried-1612/build/cmd/dot/dot`,
`GVBINDIR=/tmp/ghl1612-carried-all` for fdp. Preflight before trusting native output.
Baseline at planning: gates 1-4 green on `e08b9daf` ([decisions.md](decisions.md#baseline)).

## Stop conditions

1. A file outside a task's write-set needs a change.
2. The same gate check fails twice in a row after fix attempts: diagnose to a
   stated mechanism, journal it, stop.
3. T1's model differs from `atan2-cr.py` on any sampled input after two fix
   attempts: the error bound or the rounding step is wrong; stop with the inputs.
4. `graphs-fdp`, `2183` or `tree-graphs-directed-clust1` still differs from
   native: find the first differing libm call (layer 3 log, then #142's trace
   recipe). If it is an `atan2` where the model equals the correctly rounded
   value but not Apple's, journal it as an AD-3 row and continue; anything else
   is a halt with the mechanism.
5. A test other than T1's and T2's new ones fails because of the swap. Re-pin
   only after stating which value it pinned and showing the new value equals
   native; a re-pin to a non-native value is a halt.
6. Gate 6 shows `lost > 0`, a lost structure, or a drift row whose diff against
   native grows. Per the queue rules that is a halt even on an accepted row:
   journal the row's first differing libm call (`cos`/`sin` or a non-correctly
   rounded `atan2`) and end with the question whether the maintainer accepts
   drift rows that grow while every port-site `atan2` equals Apple's.
7. A decision in [decisions.md](decisions.md) turns out wrong, or the work
   would need Apple's binary inspected (the ruling forbids it).

## Push-forward (decide alone, journal it)

- `W`, the precision step, the halving cut-off and helper boundaries in T1, as
  long as the error bound is derived in a comment and the sample passes.
- Fixture composition beyond AD-4's list; test wording and placement.
- Each locale's wording of the ledger bullet, if it says what the English says.
- Harness fixes under `harness/` (journal each).

## Index

| Doc | What |
|---|---|
| [decisions.md](decisions.md) | AD-1..AD-6 (auto-confirmed), baseline |
| [batch-1/overview.md](batch-1/overview.md) | T1: the model |
| [batch-2/overview.md](batch-2/overview.md) | T2: the sites and survey; T3: ledger and squash |
| [harness/](harness/) | `atan2-native.c` (black box), `atan2-cr.py` (mpmath), `atan2-model.ts`, `compare.mjs` (gate 6) |
| [diagrams/data-flow.md](diagrams/data-flow.md) | where the angle goes |
| [diagrams/component-map.md](diagrams/component-map.md) | touched components |
| [decision-journal.md](decision-journal.md) | mission journal |

| Batch | Status |
|---|---|
| 1: T1 | [x] |
| 2: T2, T3 | [x] (T2 halt resolved by the 2026-12-10 ruling: accepted libm variance) |

## Session end

- One row in `plans/decision-journal.md`; `.agent-notes/issue-209.md` (T3).
- The final message ends with the driver's status line.
