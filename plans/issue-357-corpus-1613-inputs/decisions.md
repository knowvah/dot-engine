<!-- SPDX-License-Identifier: EPL-2.0 -->

# Decisions: issue #357

## Auto-confirmed (unattended)

Planned by `/plan-mission --unattended next --branch chore/issue-queue` on
2026-12-15. `next` resolved to #357: no open `queue:planned` issue; #357 is the
lowest-numbered open `queue:ready` issue, and its blockers #358–#362 and #365 are
all closed. Nobody confirmed the decisions below. Each one names the options it
rejected and the evidence, so the maintainer can audit it. Planning measurements:
[harness/planning-smoke.md](harness/planning-smoke.md).

### AD-1: admit all seven 16.1.3 inputs, `2750` included

- **Decision:** delete the seven `pending-input` lines from `MANUAL_QUARANTINE`
  (`test/corpus/enumerate.ts:228-237`). `2750`, `2753`, `2754`, `2879`, `2880`,
  `xdot_span` and `xdot_slash_span` become `applicable`. Replace the block with an
  "admitted by #357" comment that gives each input's reason, as #298's block
  does (`enumerate.ts:246-253`).
- **Why:** ADR-0006 decision 5 names #357 as the step that admits them. Planning:
  six render and equal carried 16.1.3 on all six `dot` formats.
- **`2750` is admitted although native exits 1.** Native's exit comes from the
  library, `lib/common/ns.c:x_cutval` (`agerrorf` then `graphviz_exit`). It is
  not the `dot` command's render skip (#299). The port mirrors it at
  `src/layout/dot/ns-range.ts:cutvalOverflow`: the same `Error:` line, then a
  `RenderError`. The survey scores a missing native document as `oracle-error`
  before it renders the port (`test/corpus/survey.ts:539`), which is the row the
  maintainer asked for on #357 ("admit it as an input that native fails on").
- **Rejected:** keeping `2750` quarantined under a new reason (a new taxonomy
  value, against #298 AD-1's precedent); `oracle-crash` (native does not die on a
  signal, `enumerate.ts:41`).

### AD-2: admit `2760` (it leaves `oracle-crash`)

- **Decision:** delete `'2760.dot': 'oracle-crash'` and its comment block
  (`enumerate.ts:212-226`). `oracle-crash` then has no entry. Keep it in the
  `QuarantineReason` union, and move the re-test command from the deleted comment
  to `test/corpus/README.md`'s `oracle-crash` row, which today says the command
  is "beside the entry".
- **Why:** the maintainer's comment on #357 asks for it. Planning: carried 16.1.3
  exits 0 (patch `0002`, graphviz!5195, [U2](../../docs/known-divergences.md));
  the port equals it on all six `dot` formats. Pristine 16.1.3 still exits 139,
  but it is the bisect build, not the oracle (ADR-0006).
- **Rejected:** leaving `2760` for a later issue (the maintainer tied it to this
  one); deleting `oracle-crash` from the union (the taxonomy keeps unused reasons:
  `gvpr`, `include` and others have no entry, and the next oracle bump may need
  it).
- **`pending-input` stays in the union**, unused, with its doc comment reworded so
  it no longer says #357 is pending (#298 AD-1's last bullet, same reasoning).

### AD-3: pin the inline upstream tests in `src/`, one file per upstream test

- **Decision:** five new vitest files beside the code each one exercises, in the
  form of `src/layout/dot/compound-lhead-no-arrow-2874.test.ts`. Each holds the
  source verbatim, the capture command, native carried 16.1.3's output, and says
  it is a pin rather than a red test. Names are push-forward; suggested:

  | upstream | file | pins |
  |---|---|---|
  | `test_2869` | `src/common/make-label-blank-first-line-2869.test.ts` | the three graphs rendered in order in one process, each `-Tsvg` (and `-Tplain`) equal to native's matching document |
  | `test_2884` | `src/render/svg-background-gradient-2884.test.ts` | `-Tsvg` equals native; the polygon upstream's regex looks for is there |
  | `test_2875` | `src/common/graph-init-inch-overflow-2875.test.ts` | the five sources, `-Tsvg` and `-Tplain` equal to native |
  | `test_2876` | `src/render/plain-canon-label-2876.test.ts` | `-Tplain` equals carried native (`abx`, `aby`); the header records that pristine prints freed bytes |
  | `test_2879` | `src/layout/fdp/fdp-determinism-2879.test.ts` | 30 port `-Tjson` renders of `tests/2879.dot`'s text under fdp are identical and equal native by `compareJson` |

- **`test_2869`:** the port's `parse` reads one graph (planning: one document from
  the three-graph source), so the test splits the source and renders each graph
  in turn. Native's hazard (an uninitialised first span freed by `gvFreeLayout`)
  has no TypeScript analogue; the test pins the output, and its header says so.
- **`xdot_slash_span`'s `neato -n1` step is not pinned.** The port has no
  `neato -n` (#399 carries upstream's test). The corpus row pins the `dot -Tdot`
  step it feeds from; T4 comments on #399.
- **The corpus inputs are not pinned again:** their upstream tests only check that
  dot does not crash, and the admitted corpus rows check more than that.
- **Rejected:** vendoring the sources as corpus files (#148 AD-1, #298 AD-3: the
  corpus is the pristine checkout); one combined file (each test belongs beside
  its C function, and the 500-line limit would bind); adding cases to #362's
  `fdp-head-parity.test.ts` (that file is #362's pin of the ND_id order, and a new
  file leaves its history alone).

### AD-4: registries, dashboards and timings are not touched

- **Decision:** leave `parity*.json(l)`, `*-parity-*.json(l)`, `PARITY-*.md`,
  `native-timings.json`, `perf.json`, `failure-sites.json` and every accepted
  registry as they are. T2's results go to `classification.md` and to issue
  comments.
- **Why:** the queue rules reserve the full survey for the maintainer's pre-merge
  run; #298 AD-4 is the precedent. The corpus tests check registry ids ⊆ manifest
  ids, so new applicable ids break none (T1 runs the corpus suite to prove it).

### AD-5: English docs only; the locale pages are #311's

- **Decision:** edit `docs/known-divergences.md` in three places (T4) and
  `test/corpus/README.md` (T1). Leave the 23 `docs-site/*/divergences.md` pages
  and every `sourceHash` alone. T4 comments on #311 with the two sentences each
  locale page now has wrong (the 16.1.3 inputs and `2760` waiting on #357).
- **Why:** #311 is open and owns the resync; #298 AD-5 left the locales alone for
  the same reason. #360 deleted one sentence from every locale, but only because a
  deletion needs no translation; here the English page gains new text.
- **No ADR edit.** ADR-0006 decision 5 ("#357 admits them") stays true as history.
  #298 added an outcome line to ADR-0004, flagged for review; this mission does not
  repeat that.

### AD-6: classify and file; do not fix

- **Decision:** T2 classifies each admitted id on every engine and format as
  `conformant`, `native-exit` (native fails, the port reports the same error),
  or `divergence` with an assigned home. No `src/` change outside AD-3's test files.
- **Known at planning:** sfdp diverges on `2753`/`2754` (3-cycle orientation,
  likely #257) and drifts on `2750`; fdp diverges on `2760` (repeated cluster
  name, likely #224 or audit #332). T2 attributes each one to a C function
  before it files, by the queue rules' new-defect procedure.
- **Why:** #357 is a corpus issue. A fix in sfdp or fdp is a mission of its own.

## Readiness (Phase 4)

- **Observability:** N/A. No runtime code changes; the library's output is
  byte-identical (gate 5).
- **Rollback:** reversible. Revert the one commit: the manifest returns to 994
  applicable, and the tests and docs go with it. Issue comments stay and must be
  corrected by hand. Once the maintainer's survey commits registry rows for the
  eight ids, those rows must go in the same revert, because the registry tests
  require every registry id to be an applicable manifest id.
- **Scale and on-call:** none. The survey gains 8 rows, all small, fast inputs
  (each render < 0.2 s at planning).
- **Compatibility:** no API, data or published contract changes.

## Baseline

On `51aaa256` at planning: `npm run typecheck` exit 0; `npm test` 702 files, 18376
passed; `npx vitest run test/corpus test/docs` 30 files, 2998 passed. No lint
script. Tree clean apart from this brief and `.plan-mission-progress.md`.
