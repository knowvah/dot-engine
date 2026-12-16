# T2: classify the admitted ids against native carried 16.1.3

## Context

Gate 6 of the queue rules. No `src/` behaviour changes, so the only corpus ids this
mission can move are the eight T1 admits. Each of them enters the `dot` survey and,
if its row is conformant, every format and engine walk
(`docs/known-divergences.md`, "Every other walk"). So the survey's reach is these
eight ids on the `dot` engine with the six formats, plus the seven other engines.
Planning results are in [harness/planning-smoke.md](../harness/planning-smoke.md).
Decision: [AD-6](../decisions.md#ad-6-classify-and-file-do-not-fix).

#298's harness, `plans/issue-298-corpus-1612-inputs/harness/classify.mjs`, renders
native (the oracle and an attribution build) and the port per (id, engine, format),
through the walkers' own workers and comparators (`diffVerdict`, `compareXdot`,
`compareDot`, `comparePlain`, `compareJson`, `compareCmapx`).

## Task

1. Copy that harness to `harness/classify.mjs` in this plan. Its oracle comes
   from `oracle-paths.mjs` (carried 16.1.3). Set the attribution build to
   pristine 16.1.3 (`ORACLE_PRISTINE_DOT_BIN`, `ORACLE_PRISTINE_GVBINDIR`,
   `ORACLE_PRISTINE_GVBINDIR_ALL`), rename its 16.1.1/16.1.2 labels, and make
   it loop over the engines `dot`, `neato`, `fdp`, `sfdp`, `circo`, `twopi`,
   `osage` and `patchwork` if it covers only `dot`. Before running it, check
   `uptime` (above 12, wait) and that `config8` exists in all four plugin dirs.
   Planning regenerated `/tmp/ghl1613`; regenerate `/tmp/ghl1613-all` with
   `sh test/corpus/gen-headless-gvbindir.sh all /tmp/ghl1613-all` if it is
   missing.
2. Run it for the eight ids, all engines, formats svg, xdot, dot, plain, json
   and cmapx, with stderr captured. Write output under `$TMPDIR`; commit only
   `classification.md` and the harness.
3. Give each (id, engine) a class (AD-6), with its evidence:
   - `conformant` is expected on `dot` for all of them except `2750`. Stderr
     differences already known are listed, not reclassified: the input-name
     wording (`<stdin>` or the file name, against `input`). List any other
     stderr line that only one side prints; do not reclassify for it.
   - `native-exit` for `2750` on `dot`: record native's stderr, the port's
     `console.error` line and throw site, and that both come from `x_cutval`.
     Record its other engines, where native renders, as ordinary rows.
   - `2760` on `dot`: record pristine 16.1.3's exit beside carried's (139
     against 0 at planning) for AD-2.
4. **Divergences (diagnosis mode).** Planning found sfdp on `2753`/`2754` (a
   3-cycle in another orientation), sfdp on `2750` (≤ 0.0005 in drift), and fdp
   on `2760` (node `l` placed differently; cluster name `cluster` repeated). For
   each one, and for any new one: find the first diverging phase and name the
   C function (`lib/<dir>/<file>.c:<function>`) by comparing intermediate values.
   Use the env-gated hooks of an instrumented `$TMPDIR` copy of the carried build
   if needed (`.agent-notes/` and `plans/graphviz-16-1-3-rebaseline/` describe
   the technique). Then find each one a home by the queue rules' procedure:
   - a `file-audit` ticket for that C file (fdp: #332), as a checklist comment;
   - otherwise an open issue on the same function (#257 for an sfdp 3-cycle,
     #224 for fdp repeated names), as a comment;
   - otherwise a new `follow-up` issue with `C: …` on the body's first line.
   Do not fix anything. Spend at most about 45 minutes per divergence. If its
   mechanism is still unknown after that, record what was ruled out and the next
   probe in the comment, and file it as unattributed `follow-up` (still not a
   fix; no stop).
5. Comment on each issue you assigned (one comment per issue: ids, engine,
   format, the measured difference, the C function, and the probe path).
6. Write `classification.md` in this plan: one table with a row per (id, engine)
   giving class, per-format result, native exit and first stderr line, port
   behaviour, and assigned issue; then one line per divergence giving its
   mechanism, or what was ruled out.

## Write-set

`plans/issue-357-corpus-1613-inputs/harness/classify.mjs` (new),
`plans/issue-357-corpus-1613-inputs/classification.md` (new); issue comments and
issues through `gh`.

## Read-set

`plans/issue-298-corpus-1612-inputs/harness/classify.mjs`,
`plans/issue-298-corpus-1612-inputs/classification.md` (its format),
`test/corpus/oracle-paths.mjs`, `src/layout/dot/ns-range.ts:85-110`,
`gh issue view 257 224 332`.

## Interface contracts

Output consumed by T4, in `classification.md`:
`{ id, engine, class: 'conformant' | 'native-exit' | 'divergence', issue?: number, cFunction?: string }`
per row, and for `2750`, `{ nativeError: 'overflow when computing edge weight sum', cSite: 'lib/common/ns.c:x_cutval', portSite: 'src/layout/dot/ns-range.ts:cutvalOverflow' }`.

## Acceptance criteria

- Given the eight ids, when the harness runs, then every (id, engine, format)
  has a recorded result in `classification.md`.
- Given `2753`, `2754`, `2879`, `2880`, `xdot_span`, `xdot_slash_span` and
  `2760` on `dot`, when compared on all six formats, then each equals native,
  or its row names the divergence and its issue (and the journal says this
  contradicts the planning smoke).
- Given each divergence, when classified, then its row names a C function (or
  says it is unattributed, with what was ruled out) and an issue number.
- Given the harness, when it is run again, then it gives the same rows (native
  is deterministic on these inputs; record it if not).

## Quality bar

Commit `docs(T2): classify graphviz 16.1.3's admitted inputs`.

**Observability:** N/A — no new observable operations.
**Rollback:** Reversible (plan files and issue comments only).
