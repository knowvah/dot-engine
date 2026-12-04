# T3: gates, targeted survey, journals, squash

**Agent:** inline. **Writes:** `plans/decision-journal.md`,
`.agent-notes/issue-299.md`, this mission's `decision-journal.md`, README
summary. **Depends on:** T1, T2.

## Gates (record each result in the mission journal)

1. `npm run typecheck`: exit 0.
2. `npm test`: exit 0 (planning: 637 files, 16439; expect +6 tests).
3. `bash test/golden/gates.sh`: 5/5.
4. `npx vitest run test/corpus test/docs`: exit 0.
5. Smoke bytediff: **not run**. `git diff --stat <base>..HEAD -- src/` must be
   empty; journal that output as the reason.
6. Targeted survey. The change reaches no output (no `src/` change), so the
   survey re-checks the facts the doc states, on head:
   - The ruling probe: native carried `-Tsvg` on
     [harness/probe.gv](../harness/probe.gv) (rc 1, 0 bytes) and
     `npx tsx plans/issue-299-render-skip-docs/harness/port.mts` (1294 bytes,
     the three `agseterrf` pieces).
   - One id per first-error row of the dot table, native carried `-Tsvg`, run
     from the repo root with `GVBINDIR=/tmp/ghl1612-carried`, corpus root
     `~/git/graphviz-16.1.2/tests` (paths from `corpus-manifest.json`):
     `1213-1`, `2773`, `1314`, `1332`, `2746`, `2723`, `1323`, `1581`, `2825`,
     `2516`, `2619_1`. Expect rc 1 and 0 bytes each, and the first stderr
     line equal to the table's error. Engine rows: `-Ktwopi 2095`, `-Kfdp 1221`
     with `GVBINDIR=/tmp/ghl1612-carried-all`, rc 1 and 0 bytes.
   - Write the rows to `harness/survey.md` (id, rc, bytes, first stderr line).

Run `oraclePreflight` (`test/corpus/oracle-env.ts`) or check `config8` in both
plugin dirs first; a missing one is fixed with `GVBINDIR=<dir> <dot> -c`. Check
`uptime`; above 12, wait.

## Records

- One row in `plans/decision-journal.md` (date, `issue #299
  (plans/issue-299-render-skip-docs/)`, what, why, files, gates), in the form
  of the #300 and #303 rows.
- `.agent-notes/issue-299.md`: `agreseterrors` has a second caller,
  `cmd/gvedit/csettings.cpp:405`, so "dot.c is the sole caller" is true only of
  `dot` and the library; the plain walk spells the class `oracleError`, the
  others `oracle-error`.
- Fill the README's Summary and tick the batch table.

## Squash

`git tag issue-299/pre-squash`, `git reset --soft <base>`, one commit with
`git -c commit.gpgsign=false commit -F <msgfile>`:

```
docs(divergences): record the 16.1.2 render skip as not ported

graphviz 16.1.2's dot command skips rendering after a layout error; no
library function does, so the port keeps libgvc's behaviour and reports
the error through console.error or agseterrf. A test pins the 41 dot and
5 engine render-skip rows as oracle errors outside every accepted registry.

Refs: #299
```

Lines ≤ 80, subject ≤ 72, no attribution lines. Never push, rebase, sign,
open a PR, or use `git stash`.

## After the squash

Comment on #299: the commit sha, the doc section link, the test, gate results,
and that it closes when the queue branch merges. Do not close it.

## Acceptance

- Given head, when gates 1-4 run, then each exits 0.
- Given `git diff <base>..HEAD -- src/`, then it is empty.
- Given the survey rows, then every native row is rc 1 with 0 bytes and the
  first error the doc names; any mismatch is stop 3.
- Given `git log <base>..HEAD`, then exactly one commit, footer `Refs: #299`.

Observability: N/A. Rollback: Reversible (revert the one commit).
