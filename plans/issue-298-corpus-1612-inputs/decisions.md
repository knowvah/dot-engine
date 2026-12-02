# Decisions: issue #298

## Auto-confirmed (unattended)

Planned by `/plan-mission --unattended #298 --branch chore/issue-queue` on
2026-12-02. #298 carries `queue:ready`, no `needs-ruling`; its blocker #297 is
closed. Nobody confirmed the decisions below. Each names the options it rejected
and the evidence, so the maintainer can audit it. Planning measurements:
[harness/planning-smoke.md](harness/planning-smoke.md).

### AD-1: admit six of the seven inputs; `2760` becomes `oracle-crash`

- **Decision:** remove the seven `pending-input` lines from `MANUAL_QUARANTINE`
  (`test/corpus/enumerate.ts:207-215`). Add `'2760.dot': 'oracle-crash'` with a
  comment (native 16.1.2 carried exits 139; upstream `test_2760` is `xfail`).
  `2745`, `2762`, `2762_1`, `2764`, `2764_1` and `2870_3` become `applicable`.
- **Why:** ADR-0004 decision 4 names #298 as the step that admits them. The
  quarantine taxonomy's `oracle-crash` means "the native oracle itself aborts"
  (`enumerate.ts:40`), true of `2760` only.
- **`2745` is admitted, not quarantined:** native exits 1 with no output
  (`trouble in init_rank`), a 16.1.2 render skip. Every other render skip is an
  applicable row with verdict `oracle-error`: `1213-1`, `1213-2`, `1328`, `1939`,
  `2471`, `2796` carry the same first error (`parity.json`;
  `docs/known-divergences.md` "16.1.2 render skip"). #299's ruling (not ported; the port keeps libgvc's
  behaviour) asks only that these rows read as oracle errors.
- **`2870_3` is admitted although the port throws on it:** it is #300's own
  upstream input (native 16.1.1 carried exits 139; 16.1.2 renders). As an
  applicable row it gives #300 the corpus result to flip. Survey verdict until
  then: `errored`, a new id, not a regression of a passing one.
- **Rejected:** keeping `2745` quarantined under a new reason such as
  `render-skip` (a new taxonomy value, against the brief's push-forward rule and
  the existing precedent); keeping `2870_3` quarantined until #300 (the issue asks
  to admit all of them, and #300 then has no corpus row).
- **`pending-input` stays in the `QuarantineReason` union**, unused, with its doc
  comment reworded so it no longer names #298 as pending: the taxonomy already
  keeps unused reasons (`gvpr`, `include`, `non-graph`, `raster-only-ref`,
  `parse-unsupported` have no manifest entry today), and ADR-0004 decision 4
  uses it for the next oracle's added inputs.

### AD-2: correct the six stale `oracle-crash` entries by admitting them

- **Decision:** remove `2746.dot`, `2761.dot`, `2761_1.dot`,
  `../doc/infosrc/record.dot`, `../doc/dotguide/structs.dot` and
  `../graphs/directed/structs.gv` from `MANUAL_QUARANTINE`. All six become
  `applicable` (planning's simulated enumeration).
- **Why:** none of them crashes on the oracle. Each exits 1 with no output
  (planning smoke), a render skip, which the corpus holds as an applicable
  `oracle-error` row. `graphs-structs`, applicable today, fails the same way as
  the three `tree-*` entries (`shortest.c:194: destination point not in any
  triangle`). The maintainer listed all six as stale on #298.
- **Rejected:** a new reason (as AD-1); leaving the reasons stale and filing a
  follow-up (the six lines sit in the same table this mission edits, and a wrong
  `oracle-crash` misleads every reader of the manifest).
- **Cost:** none to the other walks. Every other format and engine walk takes
  its ids from the survey's conformant set (`docs/known-divergences.md`, "Every
  other walk"), so an `oracle-error` row reaches no other walk.

### AD-3: port `test_2874` as a pinned vitest test, not a corpus file

- **Decision:** a new `src/layout/dot/compound-lhead-no-arrow-2874.test.ts`
  holds both `test_2874` sources verbatim and pins native 16.1.2 carried output
  (`-Tplain`, as `no-out-edge-2765.test.ts` does) and empty stderr. It also
  asserts, for each source, which `makeCompoundEdge` branch it takes in
  `compound.ts` (`clipHeadNormal` with `eflag` false and no crossing; and
  `applyHeadClip` with `sflag` false and the spline starting inside).
- **Why:** the corpus is the pristine upstream checkout's files (manifest paths
  are relative to `ORACLE_CORPUS_ROOT`); an inline source has no file there.
  CLAUDE.md: "Port the tests too."
- **Rejected:** vendoring the two sources as `.dot` files into the corpus
  (#148 AD-1 rejected vendoring: it mixes trees and breaks `corpus-links.ts`);
  a docs-only note (pins nothing).

### AD-4: registries, dashboards and timings are not touched

- **Decision:** leave `parity*.json(l)`, `*-parity-*.json(l)`, `PARITY-*.md`,
  `native-timings.json`, `perf.json` and every accepted registry as they are.
  The targeted survey's results go to `classification.md` in this plan and to
  issue comments.
- **Why:** the queue rules reserve the full survey for the maintainer's
  pre-merge run; #148 AD-2 is the precedent. Corpus tests only check registry ids
  ⊆ manifest ids, so adding applicable ids breaks none (planning ran the corpus
  suite green on the base; T1 re-runs it on the new manifest).

### AD-5: update the English `docs/known-divergences.md`, not its translations

- **Decision:** edit three places in `docs/known-divergences.md`, all in the
  "Pending 16.1.2 ports" and "16.1.2 render skip" sections (around lines
  1420-1470 at planning):
  1. the paragraph saying the seven inputs are quarantined as `pending-input`
     "until #298 admits them": say what this mission did (six admitted, `2760`
     quarantined as a native crash);
  2. the "Pending 16.1.2 ports" rows: #300 gains `2870_3` (port throws, native
     16.1.2 renders); #302's "the quarantined input `2746`" becomes the admitted
     input, with the verdict T2 measures; #299's id count follows item 3;
  3. the render-skip "`dot` survey" table: add the admitted render-skip ids
     (`2745`, `2746`, `2761`, `2761_1`, the three `tree-*`) under their first
     layout error as T2 measures it, and update the "34 survey ids" count.
- **Why:** ADR-0004 decision 5 lists every render-skip row in that page and on
  #299; decision 6 lists every failure 16.1.2 causes on its port issue and in
  "Pending 16.1.2 ports". Leaving the "until #298 admits them" sentence would be
  false after merge.
- **Translations untouched:** the 23 locale `docs-site/*/divergences.md` pages
  are already stale against the English source (#311); #200 and `f4cc4c1e`
  are precedents for leaving `sourceHash` alone. No docs test compares locale
  content with the English page (`test/docs/*`).
- **Rejected:** no docs change (leaves a false statement); translating the
  edits into 23 locales (cost without accuracy; #311 owns the resync).

### AD-6: classify and file; do not fix

- **Decision:** T2 classifies each admitted id against native 16.1.2 carried as
  one of `conformant`, `render-skip` (oracle-error, #299), `pending-port`
  (an open `upstream-16.1.2` issue explains it: #300–#303), or `port-defect`
  (filed per the queue rules' new-defect procedure). No `src/` change outside
  the AD-3 test file.
- **Why:** #298 is a corpus issue; #300 and #302 are their own queue missions.
  The issue's two "no port change" claims are confirmed by test, not by a fix.
- **Known at planning:** the port throws on `2746` (`reading 'x'`), `2761` and
  `2761_1` (`reading 'info'`) and `2870_3` (`reading 'info'`). T2 finds each
  throw site, names the C function the native path takes instead, and assigns
  it: `2870_3` to #300 (planning evidence above), `2746` most likely #302 (the
  maintainer's note on #298), `2761*` to whichever issue the throw site matches,
  or a `follow-up`. `2745`'s missing `trouble in init_rank` is already audit
  #318's `lib/common/ns.c:init_rank` line: comment the new probe there.

## Baseline

On `c00c50a2` at planning: `npm run typecheck` exit 0; `npm test` 632 files,
16317 passed; `npx vitest run test/corpus test/docs` 27 files, 2893 passed. No
lint script exists. Working tree clean apart from this brief.

## Rollback

Reversible: revert the squashed commit. The manifest returns to 982 applicable
ids, the docs paragraph to its planning text, and the new test file goes away.
No `src/` behaviour changes.

What a revert does not undo, and what it takes with it:

- The comments on #298, #299, #300, #302, #235 and #318, and the new issue
  #349, stay as written. They describe the admitted state ("34 → 41" render
  skips); correct them by hand.
- The admission, the two pins (the `test_2874` test and the
  `buildRanksFindStart` cases) and this mission record are one commit. To take
  back the admission alone, revert only `test/corpus/` and
  `docs/known-divergences.md`, or revert the commit and restore `plans/`,
  `.agent-notes/issue-298.md` and the two test files from it.
- Once the maintainer's survey has committed registry rows for the 12 admitted
  ids, remove those rows in the same revert: the registry tests require every
  registry id to be an applicable manifest id.
- `docs/adr/0004-graphviz-16.1.2-oracle.md` carries an outcome line under
  decision 4; it goes with the commit.
