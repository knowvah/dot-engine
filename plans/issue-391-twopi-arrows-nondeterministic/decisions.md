<!-- SPDX-License-Identifier: EPL-2.0 -->

# Decisions: issue #391

The maintainer ruled **Option 1** on #391 (comment, 2026-12-14): mark the five
twopi rows `oracle-nondeterministic` like the other four, and say in A1 that native
varies. The decisions below cover only how to carry that out.

## Auto-confirmed (unattended)

| AD | Decision | Rejected |
|---|---|---|
| AD-1 | A committed pin list, `test/corpus/oracle-nondeterministic.json`, read by the walk's probe | hand-edit only; more draws; clear caches |
| AD-2 | Pins are keyed like `OracleFailureKey` (engine → format → id); only the five `twopi`/`xdot` rows are pinned | pin all nine; pin json/plain too |
| AD-3 | A pinned key returns its pinned `nDraws` without drawing and without recording; it is consulted only on a divergence | pin overrides pass |
| AD-4 | The five rows are re-walked with `engine-walk.ts`, all caches and output in `$TMPDIR`, and spliced into the committed files where they already sit | hand-edit the rows; full twopi walk |
| AD-5 | The five `accepted-divergences-engines.json` entries stay unchanged | retire them; rewrite their bounds |
| AD-6 | Each pin carries the measured evidence (runs, histogram, build, date); a file with one distinct output in 100 runs is not pinned | pin on the issue's figures alone |
| AD-7 | `docs/known-divergences.md` A1 states the ruling; the locale `divergences.md` pages are not touched (#311) | edit the 23 locale pages |

### AD-1: a committed pin list

- **Context.** `probeOracleDraws` (`test/corpus/oracle-nondeterminism.ts:33-47`)
  draws native 3 more times on a divergence and records the count in the
  machine-local cache (`oracle-env.ts:205-240`, `~/.cache/dot-engine/oracle/...`),
  keyed by release. The maintainer's cache already holds a count for these five ids
  (the 16.1.3 walk, `9cf6481d`, wrote them `diverged`), so the next survey reads that
  record and writes `diverged` again. A hand edit of `parity-twopi.jsonl` would last
  until then.
- **Decision.** Add `test/corpus/oracle-nondeterministic.json`. The probe reads it
  before the cache. It is committed, reviewed, and has a fitness test (T2).
- **Rejected.** Hand-editing the rows: undone by the next survey (above).
  Raising `EXTRA_ORACLE_DRAWS`: it costs every diverged row on every engine more
  native runs, and it is still chance. `graphs/arrows.gv` drew its rarer outputs
  in 4 of 40 runs (the issue), so with 4 draws it is missed about 0.9^4 ≈ 66% of
  the time. Clearing the cache: it lives on the maintainer's machine, outside the
  write-set, and the result would again be chance.
- **Consequence.** A pinned row reads `oracle-nondeterministic` on every machine
  and in every walk, until someone removes the pin.

### AD-2: key and scope

- **Decision.** The shape is `{ comment, <engine>: { <format>: { <id>: Pin } } }`,
  the same key the probe uses. Pin the five ids for `twopi`/`xdot` only.
- **Rejected.** Pinning all nine: the other four already read
  `oracle-nondeterministic` from the probe. `tree-graphs-directed-oldarrows` was
  not measured (#391), and the issue asks for five. Name the four in the report
  as candidates; do not pin them. Pinning `json`: `json-parity-twopi.json`
  already has four of the five as `oracle-nondeterministic` (`share-newarrows`
  reads `accepted`). No one asked for it, so report it as an observation.
  `plain-parity-twopi` has no probe; its rows are accepted because they inherit
  the xdot acceptance (`accepted-divergences-plain.json`), and that stays.

### AD-3: precedence

- **Decision.** `probeOracleDraws(key, first, draw, env, pins)`: a pinned key
  returns `pins[...].nDraws`, makes no draw and writes no record. An unpinned key
  works as it does today. The walk calls the probe only on a divergence
  (`engine-walk.ts:551-560`, `json-walk.ts:366-372`), so a pinned row that starts
  to equal native still reads `pass`.
- **Rejected.** Checking the pin before comparing would hide a port that starts
  to match native's usual drawing.

### AD-4: how the rows change

- **Decision.** Copy `parity-twopi.jsonl` without the five rows to `$TMPDIR`. Run
  `XDG_CACHE_HOME=$TMPDIR/issue-391-cache npx tsx test/corpus/engine-walk.ts twopi
  $TMPDIR/.../parity-twopi.jsonl`; the resume walks only the missing five. Then
  put the five new rows back into the committed `.jsonl` and `.json` where they
  already sit (lines 698, 699, 704, 808, 809), recount `counts`, and keep the
  rest of the `.json` header. Then regenerate the dashboards with `parity-report.ts`.
- **Why.** The walk writes `parity-twopi.json` itself, from the row order in the
  `.jsonl` (`engine-walk.ts:417-418, 562-588`), so the five rows would move to
  the end; putting them back keeps the diff to five rows. The new rows reflect
  the port after #336 (the committed ones predate it) and come from the real walk.
- **Rejected.** A hand edit: the committed `nDiffs`/`firstDiff` predate #336.
  A full twopi walk: the queue rules reserve it for the maintainer.

### AD-5: the accepted entries stay

- **Decision.** Leave the five `twopi` entries in
  `accepted-divergences-engines.json` unchanged, as the four already marked
  `oracle-nondeterministic` are. `staleReason` exempts nondeterministic rows
  (`registry-staleness.ts:84`).
- **Rejected.** Retiring them: the registry pairs every removal with prose, the
  family would be treated two ways, and Option 1 does not ask for it.
  Rewriting the bounds was Option 2.

### AD-6: evidence in the pin

- **Decision.** Each pin has the form
  `{ nDraws, runs, histogram, oracle, measured, ref, issue }`, from
  `harness/measure.sh 40` on the carried build. A file with one distinct output
  in 40 runs is measured again over 100. If it still shows one, do not pin it:
  its row stays `diverged`/accepted. Journal it and comment on #391.
- **Planning measurement** (2026-12-15, carried 16.1.3, 20 runs, xdot):

  | File | Distinct | Histogram |
  |---|---|---|
  | `graphs/arrows.gv` | 2 | 11, 9 |
  | `graphs/newarrows.gv` | 3 | 17, 2, 1 |
  | `graphs/arrowsize.gv` | 2 | 17, 3 |
  | `share/newarrows.gv` | 2 | 16, 4 |
  | `windows/newarrows.gv` | 2 | 18, 2 |

### AD-7: docs

- **Decision.** In `docs/known-divergences.md`, change the A1 twopi arrows
  section (lines 128-176): all nine ids are `oracle-nondeterministic`. Five of
  them are pinned in `oracle-nondeterministic.json`, and the text says why. The
  "A ruling is asked in #391" sentence becomes the ruling. Keep the RCA prose;
  it is still true of the drawings.
- **Rejected.** The locale pages: #311 owns them, as #357's AD-5 kept them out.

## Operational readiness

- **Observability:** N/A. This is test infrastructure; library behaviour does not
  change.
- **Rollback:** Reversible, with `git revert` of the squashed commit. Pins are
  data; removing one restores the probe's behaviour.
- **Scale:** five pinned keys. Each walk's divergences read the pin file once
  (memoised).
- **Backwards compatibility:** `src/` and the published API do not change. The
  walk's row schema does not change (`status`, `nDraws`).

## Baseline (planning, base `66848703`)

typecheck 0; `npm test` 714 files, 18516 passed; `npx vitest run test/corpus
test/docs` 35 files, 3110 passed. There is no lint script; typecheck is the lint
gate.
