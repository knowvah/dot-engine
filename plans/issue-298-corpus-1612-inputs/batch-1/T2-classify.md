# T2: classify the admitted ids against native 16.1.2

## Context

Gate 6 of the queue rules. The 13 entries T1 touched, plus `2760` as a control
that the port still renders, are the whole reach of this change: no `src/`
behaviour changes, so no other corpus id can move. Planning results:
[harness/planning-smoke.md](../harness/planning-smoke.md). Decision:
[AD-6](../decisions.md#ad-6-classify-and-file-do-not-fix).

#148 built a reusable harness,
`plans/issue-148-corpus-1611-inputs/harness/classify.mjs` (225 lines): native
oracle, an older native for attribution (`OLD_DOT_BIN`, `OLD_GVBINDIR`), and the
port, per (id, engine, format), compared with the survey's own comparators
(`diffVerdict`, `compareXdot`, `compareDot`).

## Task

1. Copy the harness to `harness/classify.mjs` in this plan. Its oracle comes
   from `oracle-paths.mjs` already (16.1.2 carried); set the attribution
   defaults to 16.1.1 carried (`~/git/sseely/graphviz-carried/build/cmd/dot/dot`,
   `/tmp/ghl1611-carried`), rename its 16.1.0/16.1.1 labels, and add `-Tplain`
   and `-Tjson` and `-Tcmapx` if it lacks them. Check `uptime` first (above 12,
   wait).
2. Run it for the 12 admitted ids and `2760`, dot engine, formats svg, xdot,
   dot, plain, json, cmapx, with stderr captured. Output under `$TMPDIR`; commit
   only `classification.md` and the harness.
3. For each id, the class (AD-6) and evidence:
   - `conformant` expected for `2762`, `2762_1`, `2764`, `2764_1` on every
     format (stderr differences are known: #216 port warnings, #225 rankset
     cluster name, the input-name wording; list them, do not reclassify).
   - `render-skip` for `2745`, `2746`, `2761`, `2761_1`, the three `tree-*`:
     record the **first layout error** native prints (T4 needs it) and what
     the port does (renders, or throws).
   - `2870_3`: confirm `pending-port` #300.
4. **Throw sites (diagnosis mode).** For each id the port throws on (`2870_3`,
   `2746`, `2761`, `2761_1` at planning): capture the inner stack (the cause of
   the `InternalError`; `rethrowAtBoundary` in `src/errors.ts` wraps it), the
   port function and `file:line`, and the C function the native path takes at
   that point (instrument a `$TMPDIR` copy of the carried build if needed).
   Assign: #300 (`lib/dotgen/flat.c:flat_edges`, `33bead027`), #302
   (`lib/pathplan`, `reallyroutespline`), another open `upstream-16.1.2` issue,
   or the queue rules' new-defect procedure. A throw where native reports a
   layout error is a port defect even under a render skip: under #299's ruling
   the port must render as libgvc does.
5. Comment the result on each assigned issue (one comment per issue, the ids,
   the throw site, the native behaviour), and on audit #318 add `2745` as a probe
   for its `lib/common/ns.c:init_rank` line (native `trouble in init_rank`, port
   silent).
6. Write `classification.md` in this plan: one table, a row per id: class,
   per-format result, native first error, port behaviour, assigned issue.

## Write-set

`plans/issue-298-corpus-1612-inputs/harness/classify.mjs` (new),
`plans/issue-298-corpus-1612-inputs/classification.md` (new); issue comments and
issues via `gh`.

## Read-set

`plans/issue-148-corpus-1611-inputs/harness/classify.mjs`,
`plans/issue-148-corpus-1611-inputs/classification.md` (format),
`src/errors.ts:270-295`, `gh issue view 300 302 318 299`.

## Interface contracts

Output consumed by T4: for each render-skip id, `{ id, firstError: string }`
(native's first `Error:` or pathplan line, normalised as the render-skip table
words it, e.g. `trouble in init_rank`); for each port-throw id,
`{ id, issue: number, portSite: 'file:line' }`. Both live in `classification.md`.

## Acceptance criteria

- Given the 12 admitted ids, when the harness runs, then each has a class and
  every format's result recorded in `classification.md`.
- Given an id the port throws on, when classified, then the row names the port
  throw site `file:line`, the C function on native's path, and an issue number.
- Given `2762`, `2762_1`, `2764`, `2764_1`, when compared on svg, xdot, plain,
  cmapx and dot, then each equals native, or the row names the divergence and
  its issue (that would refute the `build_ranks` claim: journal it).

## Quality bar

Commit `docs(T2): classify graphviz 16.1.2's admitted inputs`.

**Observability:** N/A — no new observable operations.
**Rollback:** Reversible (plan files and issue comments only).
