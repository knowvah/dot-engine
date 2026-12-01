# Decisions: issue #201

## AD-1: one shared numeric module for the json, xdot and svg comparators

- **Context:** #144 gave `test/golden/compare-json.ts` `numDelta` (`:181-185`),
  `tokenValue` (`:188-193`) and an `extractNumbers` that reads `inf`/`nan` (`:195-201`).
  The issue asks for "the same helper" in compare-xdot and compare.ts. compare-json already
  imports compare-xdot (`compare-json.ts:51`, `canonColor`, `canonFont`), so compare-xdot
  importing compare-json would make an import cycle.
- **Decision:** create `test/golden/compare-numeric.ts` exporting `numDelta`, `tokenValue`
  and `extractNumbers`. compare-json deletes its three copies and imports them. compare-xdot
  and compare.ts delete their `extractNumbers` and import the shared one.
- **Consequences:** one definition of "equal number" across three comparators.
  compare-json's behaviour is unchanged except for AD-2's token pattern; its
  `compare-json-nonfinite.test.ts` and `compare-json.test.ts` must pass unchanged.
- **Rejected:** (B) export the helpers from compare-json.ts: the import cycle above, and the
  svg comparator would depend on the json one. (C) copy the helpers into each file: three
  copies of the same rule drift apart, which is how this defect arose.

## AD-2: the non-finite token is guarded by lowercase letters, not `\b`

- **Context:** compare-json reads `[-+]?\b(?:inf|nan)\b`. Native svg writes path data with
  the command letter right before the number: `svg_bzptarray` writes `M`, then
  `gvprintdouble(x)`, `,`, `gvprintdouble(-y)`, then `C`
  (`plugin/core/gvrender_core_svg.c:65-81`). A non-finite path reads `Minf,nanCinf,...`.
  `\b` finds no boundary between `M` and `i`, so the token would be skipped there.
  `gvprintdouble` prints `%.02f` (`lib/gvc/gvdevice.c:513-528`), which gives `inf`, `-inf`
  and `nan` on the oracle platform (`.agent-notes/issue-144.md`; planning saw
  `points="inf,-inf inf,nan nan,nan nan,-inf inf,-inf"` in native 1221 svg).
- **Decision:** the shared token pattern is
  `[-+]?(?:\d+\.?\d*|\.\d+)(?:[eE][-+]?\d+)?|(?<![a-z])[-+]?(?:inf|nan)(?![a-z])`.
  Svg path commands that Graphviz writes are uppercase (`M`, `C`), and the guard stops
  words such as `infinity` or `banana` matching.
- **Consequences:** on everything C prints, json reads the same tokens it did. The pattern
  differs from `\b` only for an `inf`/`nan` next to a digit, `_` or an uppercase letter,
  and of those C prints only the svg path case.
- **Rejected:** (B) keep `\b`: misses `Minf` and `Cnan`, so both sides' first path
  coordinates drop out. (C) a per-comparator pattern: undoes AD-1.

## AD-3: every numeric comparison in compare-xdot and compare.ts goes through `numDelta`

- **Context:** the eight sites listed in the README. `numDelta` returns 0 for equal values
  or two NaNs, `Infinity` when exactly one side is non-finite or the two are different
  infinities, and `Math.abs(a - b)` otherwise. `Infinity > tolerance` is always true.
- **Decision:** replace each `Math.abs(x - y)` with `numDelta(x, y)` and keep
  `delta > tolerance` and the diff record as they are. The `delta` field of a non-finite
  diff is `Infinity`. The xdot op numbers already reach the comparator as `Infinity`/`NaN`
  (`parseXDot` reads them with the strtod scan since #144), so the op loop needs only
  `numDelta`.
- **Consequences:** a NaN against a finite value, a NaN against an infinity, and an infinity
  against a finite value are diffs. Formatters that print `d.delta.toFixed(6)`
  (`compare-xdot.ts:634`, `compare.ts:341`) print `Infinity`, which is fine for a report.
- **Rejected:** (B) treat any two non-finite values as equal: hides `nan` against `inf`.
  (C) compare non-finite values as strings: the comparators work on parsed numbers, and the
  xdot op path has no string left.

## AD-4: the map, plain and dot comparators are filed, not fixed

- **Context:** planning grep found the same `Math.abs(...) > tolerance` pattern at
  `compare-map.ts:131-132` (and a NaN-skipping `extractNumbers` at `:105`),
  `compare-plain.ts:330` and `compare-dot.ts:454` (`Math.max(worst, NaN)` is NaN). The
  issue names only xdot and svg.
- **Decision:** T3 files one `follow-up` issue naming the three sites and pointing at the
  shared module as the fix.
- **Consequences:** the issue's scope stays as written; the queue rules route new defects to
  `follow-up`.

## Auto-confirmed (unattended)

Phases 2-6 ran with no one present (`/plan-mission --unattended next`). Recorded choices:

- **Blast radius:** test tooling only. No data model, API contract, `src/` file or service
  dependency changes. Write-set: `test/golden/compare-numeric.ts` (new),
  `compare-numeric.test.ts` (new), `compare-json.ts`, `compare-xdot.ts`, `compare.ts`,
  `compare-xdot.test.ts`, a new svg non-finite test file, the journals.
- **AD-1** taken over B and C on the import cycle, read at `compare-json.ts:51`.
- **AD-2** taken over `\b` on `svg_bzptarray`'s output, read at
  `gvrender_core_svg.c:65-81`.
- **AD-3** taken over B and C on the issue's own statement of the rule, which is #144's
  `numDelta`.
- **AD-4** taken on the issue's scope and the queue rules.
- **Operational readiness:** no runtime surface; observability N/A. Rollback: Reversible
  (revert the commit). Backwards compatibility: comparator verdicts can only become
  stricter; the only corpus rows with native non-finite output are osage `1221`, `1332`,
  `2721` and sfdp `2556` (scan of `~/.cache/dot-engine/oracle/xdot-oracle`, all engines;
  the svg cache holds no `inf`/`nan` token).

## Baseline

On `9007464d` at planning (2026-11-23): `npm run typecheck` exit 0; `npm test` 617 files,
15784 tests passed. Planning verdicts with the base comparators against the carried
oracle: osage `1221`, `1332`, `2721` pass on svg and xdot (xdot byte-equal); sfdp `2556`
fails with 9 svg diffs and 6 xdot diffs (accepted A6, `accepted-divergences-engines.json`).

## Rollback

Reversible: `git revert` of the squashed commit. Nothing persists outside the repo.
