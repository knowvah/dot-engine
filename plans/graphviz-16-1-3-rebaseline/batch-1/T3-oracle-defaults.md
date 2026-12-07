# T3 — oracle defaults to 16.1.3 (`test(T3)`, typescript-pro; one commit with T4)

## Context
`test/corpus/oracle-paths.mjs` is the single source of oracle locations; two shell scripts carry the same
literals and `gvbindir-defaults.test.ts` enforces agreement. All point at 16.1.2 today. AD-1, AD-5.

## Task (tests first)
1. Update the expectations in `gvbindir-defaults.test.ts` (`:158-162` and any other 1612 expectation; generic
   fixtures may stay) and `oracle-env.test.ts:25` (`GOOD_V`) to 16.1.3; run them red.
2. `oracle-paths.mjs`: `ORACLE_VERSION = '16.1.3'`; pristine build `~/git/graphviz-16.1.3/build`, pristine
   GVBINDIRs `/tmp/ghl1613`, `/tmp/ghl1613-all`; carried build `~/git/sseely/graphviz-carried-1613/build`,
   carried GVBINDIRs `/tmp/ghl1613-carried`, `/tmp/ghl1613-carried-all`. Header comments → ADR-0006.
   `ORACLE_CORPUS_ROOT` stays derived (now `~/git/graphviz-16.1.3/tests`).
3. `build-carried-oracle.sh`: `LIVE_TAG="16.1.3"`, `LIVE_CARRIED_DIR="$HOME/git/sseely/graphviz-carried-1613"`,
   `LIVE_GVBINDIR_{DOT,ALL}` → the 1613 carried dirs, `PRISTINE_BUILD` default → `~/git/graphviz-16.1.3/build`,
   header comment to match. Keep `guard_next_tag` unchanged.
4. `gen-headless-gvbindir.sh`: `BUILD` default `~/git/graphviz-16.1.3/build`, `OUT` `/tmp/ghl1613`, `ALL_OUT`
   `/tmp/ghl1613-all`, header comments.
5. `carried-selfcheck.ts`: header comment `(16.1.2)` → the pristine build of `ORACLE_VERSION`.
6. Add one guard case to the existing `it.each` in `gvbindir-defaults.test.ts`: `ORACLE_TAG=16.1.2` with no
   overrides is refused. Run with `HOME` = an empty temp dir, as the existing cases do.

## Write-set
`test/corpus/oracle-paths.mjs`, `test/corpus/build-carried-oracle.sh`, `test/corpus/gen-headless-gvbindir.sh`,
`test/corpus/gvbindir-defaults.test.ts`, `test/corpus/oracle-env.test.ts`, `test/corpus/carried-selfcheck.ts`,
plus T4's write-set (same agent, same commit).

## Do not
Run `build-carried-oracle.sh` or `gen-headless-gvbindir.sh` against real paths (T6 does). Touch `src/`.

## Acceptance criteria
- Given no env overrides, when `defaultGvbindir('dot')` / `('neato')` are read, then they are
  `/tmp/ghl1613-carried` / `/tmp/ghl1613-carried-all`, and `ORACLE_VERSION` is `16.1.3`.
- Given the two scripts, when the fitness test parses their literals, then they equal `oracle-paths.mjs`.
- Given `ORACLE_TAG=16.1.2` and no overrides, when the carried builder runs, then it exits 1 with the guard
  message before touching anything.
- Gates (with T4): typecheck, `npm test`, corpus + docs green; goldens unchanged.

## Observability / rollback
N/A. Reversible (revert the commit).
