# issue-298 mission — observations (2026-12-02)

## Observation: the corpus workers hide a port throw's site
- **Context**: classifying four admitted inputs the port throws on (`2870_3`, `2746`, `2761`, `2761_1`).
- **Finding**: `rethrowAtBoundary` (`src/errors.ts`) wraps an unexpected throw in an
  `InternalError` and keeps the original as `cause`. `test/corpus/render-one*.ts` print
  `err.stack`, which is the wrapper's: every stack ends at `renderSvg` / `render`. The throw site
  is in `err.cause.stack`. `plans/issue-298-corpus-1612-inputs/harness/throw-site.ts <input>...`
  prints it.
- **Impact**: a survey row's `errored` message names no port function. Use the script before
  assigning a throw to an issue.
- **Confidence**: High

## Observation: a probe script that imports `src/` must live inside the repository
- **Context**: first attempt put the throw-site script in `$TMPDIR`.
- **Finding**: run with `npx tsx` from `$TMPDIR`, it failed with
  `Cannot find module '../common/agerr.js'` required from `src/parser/dot.js`: outside the repo
  there is no `package.json` with `"type": "module"` in the script's scope, tsx loads the graph as
  CommonJS, and the generated parser's `.js` specifier does not resolve to the `.ts` file.
- **Impact**: put such scripts under the mission's `plans/<mission>/harness/` (as #148 and this
  mission do), not under `$TMPDIR`.
- **Confidence**: High

## Observation: a render pin cannot see `makeCompoundEdge`'s `eflag` guard
- **Context**: red-checking the `test_2874` pin
  (`src/layout/dot/compound-lhead-no-arrow-2874.test.ts`).
- **Finding**: with `&& bez.eflag` removed from `clipHeadNormal`, the port clips `bez.ep`, but no
  format writes `ep` when `eflag` is false, so `-Tplain` stays byte-equal to native. Only the
  `sflag` guard in `applyHeadClip` changes the drawing when removed. The pin therefore also asserts
  the branch, by wrapping `compound-clip.js`'s `inBoxf`, `splineIntersectf` and `boxIntersectf`
  with `vi.mock` + `vi.fn(actual.fn)` and reading their call results during a real render.
- **Impact**: the same wrapper pattern shows which branch a module-internal function took when
  the function itself cannot be spied on (it is called inside its own module).
- **Confidence**: High

## Observation: a stale `oracle-crash` hid three port throws
- **Context**: admitting `2746`, `2761`, `2761_1` (native 16.1.1 SIGSEGV, native 16.1.2 exit 1).
- **Finding**: while quarantined, nothing rendered them with the port. All three throw, for
  reasons already filed (#302, #235); `2761` also showed the component-order defect #349. The
  quarantine reason is only right while the oracle dies on a signal: exit 1 with no output is a
  render skip, which the corpus holds as an applicable `oracle-error` row.
- **Impact**: on an oracle bump, re-run every `oracle-crash` entry natively and with the port.
- **Confidence**: High

## Observation: the smoke bytediff fits a foreground call
- **Context**: gate 5 on a 12-core machine, load about 4.
- **Finding**: `BD_LANES=8 npx tsx test/tools/bytediff.ts <a> <b> <smoke-ids> <out>` ran 1960 jobs
  (49 ids, 8 engines, 5 formats) in 1 min 44 s.
- **Impact**: no background run or polling is needed for the queue's gate 5.
- **Confidence**: Medium (one run)

## Observation: lizard merges functions around a nested template literal
- **Context**: review fixes to `plans/issue-298-corpus-1612-inputs/harness/classify.mjs`.
- **Finding**: a template literal that holds another one
  (`` `errored: ${a ?? `exit ${b}`}` ``) made `lizard` report the function as 53 NLOC and CCN 20:
  it lost the end of the function and counted the ones after it. Hoisting the inner template into a
  `const` gave the true numbers. A destructured parameter (`{ a, b, c }`) is counted as one
  parameter per name, so `f(x, { a, b, c }, y, z)` is 6 parameters to the hook.
- **Impact**: when the complexity hook blocks a small function, look for a nested template literal
  or a destructured parameter before restructuring the logic.
- **Confidence**: High

## Observation: the port's failing component on `2761` is `_cc_1`, native's is `_cc_0`
- **Context**: re-running the `installInRank` trace in review to record it.
- **Finding**: the trace prints `_cc_1  rank 2 i = 0 an = 0` on `2761` and `_cc_0 …` on `2761_1`;
  native prints `_cc_0 %0 rank 2 i = 0 an = 0` on both. The mission's first record said `_cc_0`
  for both. Rank and counts agree; the name differs only by #349's component numbering.
- **Impact**: when #235 or #318 ports the `install_in_rank` message, `2761`'s text will differ from
  native's by the component name until #349 is fixed.
- **Confidence**: High
