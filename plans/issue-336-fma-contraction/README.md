<!-- SPDX-License-Identifier: EPL-2.0 -->

# Mission: issue #336: model the oracle's fma contraction and arm64 fmin/fmax

## Objective

clang compiles the oracle with `-ffp-contract=on`, so `a * b + c` in one C
expression is one `fmadd`; the port rounds twice at most of those places. The
maintainer ruled (2026-11-30): **"Use 1: model it"**, that is, `fma()` at every
call site the oracle contracts, and `fma`/`fmax`/`fmin` helpers that follow
arm64's signed-zero and NaN semantics. Children: #213, #236, #329.

The sites are enumerated from the oracle's own IR: 584 fused and 248 fmin/fmax
sites. At planning 67 had no port; the other 765 were the worklist, one ledger file
per task in [harness/ledger/](harness/ledger/), about a third of them fused already.
The final counts are in the [summary](#summary-2026-12-13).

**Done means:** `fma` equals arm64 hardware bit for bit; there is one fmin/fmax
helper; every ledger row has a disposition and `check-ledger.mjs` exits 0; #213
and #236 have tests pinned to native values; no output line that equalled native
stops equalling it; gates green. Type `fix` (patch release).

**Planning findings**
- `fma` has more wrong cases than #329 lists: it double-rounds on half-ulp ties,
  is wrong near underflow, and returns NaN for finite operands near 1e308.
  [harness/fma-model.ts](harness/fma-model.ts) was the planning prototype of the
  replacement; `src/common/fma.ts` has superseded it.
- `src/common/libm-fminmax.ts` already equals hardware on every sampled input.
- `style=wedged` differs from native for a reason that is not libm, contrary to
  `src/render/wedged-divergence.test.ts` (since removed; `wedged-native.test.ts`
  replaces it). See [AD-6](decisions.md#ad-6-the-wedged-fill-defects-are-fixed-in-t6).

**Out of scope:** `atan2`/`sin`/`cos`/`pow` models, `conc_slope` (#370), #212
(audit #332), C functions the port does not have, corpus and golden records.

## Startup (every session and after every compaction)

1. Read `~/.claude/docs/reference/autonomous-execution.md` in full.
2. Follow the queue rules injected into the session; they win over this brief.
3. Read this README, [decisions.md](decisions.md), [method.md](method.md),
   [decision-journal.md](decision-journal.md), then the current batch overview.
   Check finished work with `git log --oneline 74a68199..`.
4. Read `.agent-notes/post-16-1-followups-3.md` (disassembly, native vectors) and
   `.agent-notes/pathplan-fma-contraction-map.md` (worked examples).

## Branch and commits

- Branch `chore/issue-queue`, already checked out in the queue worktree. Create
  no branch; never merge `main` into it.
- **Base sha:** `74a68199029d8405dab949b19c3e3961b74dfa9b` (tip at planning). If the
  tip moved, use the tip at execution start and journal it.
- First commit `docs(mission): add issue-336 brief` (this directory), then one
  commit per task, with `git -c commit.gpgsign=false commit -F <msgfile>`.
- **Finish:** T11 tags `issue-336/pre-squash`, runs `git reset --soft <base>`, and
  makes one commit, footer `Refs: #336, #213, #236, #329`. Never push, rebase,
  sign, open a PR, or use `git stash`.

## Quality gates

After each task: gate 1, the touched directories' tests, `check-ledger.mjs <task>`,
and the probe comparison ([method.md](method.md#after-each-task)). After batches 2
and 3, and at the end, in order, recorded in the journal:

| # | Gate | Command | Pass |
|---|---|---|---|
| 1 | Types | `npm run typecheck` | exit 0 |
| 2 | Unit | `npm test` | exit 0 |
| 3 | Goldens | `bash test/golden/gates.sh` | 5/5 PASS |
| 4 | Corpus + docs | `npx vitest run test/corpus test/docs` | exit 0 |
| 5 | Smoke bytediff | [T11](batch-4/T11-gates-docs-finish.md) | queue rule 5, with its two exceptions |
| 6 | Targeted survey | [T11](batch-4/T11-gates-docs-finish.md) | `lost=0` on every job |

Oracle: carried 16.1.3 through `test/corpus/oracle-paths.mjs`; preflight first.
Baseline at planning: gates 1-3 green ([decisions.md](decisions.md#baseline)).
The machine's load was above 200 from another session's work. The queue rule holds:
no long native sweep above load 12.

## Stop conditions

1. A file outside a task's write-set needs a change (tests of the touched code and
   callers that only pass a new argument are inside it).
2. The same gate check fails twice in a row after fix attempts: diagnose to a
   stated mechanism, journal it, stop.
3. T1's `fma` differs from the hardware on any sampled input after two attempts.
4. A fused site makes a line lose native equality (`lost > 0`), the disassembly
   confirms the fusion, and queue rule 5's exceptions do not cover it. Follow
   [AD-5](decisions.md#ad-5-a-site-that-moves-output-away-from-native): take that
   site out, file it, go on. Halt only when more than 3 sites end that way.
5. A pinned test fails and its new value does not equal native.
6. A decision in [decisions.md](decisions.md) turns out wrong.

## Push-forward (decide alone, journal it)

- A row's disposition, when [method.md](method.md) decides it.
- Where a helper lives, how a long expression is split into named steps, test
  wording and placement, probe additions, harness fixes.
- Moving a row to another task when its port file belongs there.
- Re-pinning a test whose new value equals native (journal old, new and native).

## Index

| Doc | What |
|---|---|
| [decisions.md](decisions.md) | AD-1..AD-7 (auto-confirmed), readiness, baseline |
| [method.md](method.md) | how to decide a row, find the fused operand, test it |
| [batch-1/overview.md](batch-1/overview.md) | T1 helpers, T2 baseline |
| [batch-2/overview.md](batch-2/overview.md) | T3-T6: `lib/common`, `lib/label`, core renderers |
| [batch-3/overview.md](batch-3/overview.md) | T7-T10: layout engines |
| [batch-4/overview.md](batch-4/overview.md) | T11: gates, docs, squash |
| [harness/](harness/) | ledger, site lister, hardware check, compare tool, probes |
| [diagrams/data-flow.md](diagrams/data-flow.md), [component-map.md](diagrams/component-map.md) | flow and touched components |
| [decision-journal.md](decision-journal.md) | mission journal |

| Batch | Status |
|---|---|
| 1: T1, T2 | [x] |
| 2: T3, T4, T5, T6 | [x] |
| 3: T7, T8, T9, T10 | [x] |
| 4: T11 | [x] |

## Session end

- One row in `plans/decision-journal.md`; `.agent-notes/issue-336.md` (T11).
- The final message ends with the driver's status line.

## Summary (2026-12-13)

- **Tasks:** 11 of 11 done. Nothing is blocked.
- **Result:** every ledger row has a disposition (832 rows: 221 `already`, 159 `fused`,
  182 `minmax`, 66 `exact`, 20 `vector`, 3 `emulated`, 181 `no-port`). `fma` equals the hardware,
  and there is one `fmin`/`fmax` helper. #213 and #236 have tests pinned on native values.
- **Decisions to review:** the `wedged` fills now equal native, which retires an
  undocumented divergence (AD-6). Attribute reading changed in the functions this
  mission touched (`sep`, `epsilon`, `Damping`, `defaultdist`, `ranksep`, `area`,
  `inset`, hsv colours).
- **Gates:** 1 to 6 pass, results in the [journal](decision-journal.md) and in
  [harness/results/](harness/results/README.md). The full corpus survey and the full
  bytediff were not run; the maintainer runs them over the branch. Gate 5 cannot see
  a change in the last bit (the formats print two decimals or `%.5g`); the unit tests
  carry that evidence. Gate 6's `lost=0` is not stable on the twopi arrows rows,
  because native draws them in more than one way (#391).
- **Ruling asked:** #391, the twopi arrows family. **Follow-up filed:** #390.
