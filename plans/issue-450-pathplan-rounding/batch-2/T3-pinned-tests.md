# T3: tests and references that pin the old failure

## Rule

Every new expected value comes from the carried oracle. If a test's point was
that routing fails, and native now routes the input, do both: turn the case into
a check of the new native output, and keep the failing branch covered another
way.

To keep a failing branch covered, first try an input that still fails natively
(dot: `1332`, `2470`, `pt-issue-31-*`). If there is none, inject the fault on
both sides as #302 did
(`plans/issue-302-routespline-fail/harness/t2/route-fail-inject.patch`): a copy
of `lib/pathplan` built in `$TMPDIR` whose `Pshortestpath` returns -1, loaded
with `DYLD_LIBRARY_PATH`, and in the test a mock of `shortestPath` that returns
`null`. Native then has no "not in any triangle" line. Say in the test which it
is. `multispline.ts` imports `shortestPath` from `pathplan/shortest.js`, not
from the index: mock that module.

## The 8 tests (all found with the trial port)

| Test | Now, natively |
|---|---|
| `src/layout/neato/multispline.warn.test.ts` site 1 (`2168_1`) | routes, no warning |
| same file, site 3 (n3, n4) | routes, no warning |
| same file, "control: uninjected, PAIR fails" | routes, nothing on stderr |
| `src/layout/neato/multispline.branch.test.ts` "4x parallel edge" | not captured at planning; the trial gives four different paths |
| same file, "a member corridor native cannot route stays unrouted" | n3--n4 is two different paths; rename the test and rewrite the comment above it |
| `src/common/agnameof-static.test.ts` "genroute: no control points" | the same shape as `2168_1`; capture it. The test's point is `%5,%5` in genroute's message, so inject |
| `src/layout/dot/routing-failure-once.test.ts` "lost side-port edge" | routes, exit 0; the test's point is one report for each failed side-port edge |
| `test/golden/suite.test.ts` `neato-multispline` | regenerate `test/golden/refs/neato-multispline.svg` with `test/golden/gen-svg-refs.ts` |

The other tests of `multispline.warn.test.ts` use PAIR with a mocked
`routeSpline` and still pass. Check that their comments are still true: the file
header and the notes for sites 1, 3 and 5 describe the old failure.

## Also

- `test/golden/refs/pt-issue-31-{inline,zuduxu,rubebe}.stderr`: capture again
  (`-Tsvg`, `GVBINDIR=/tmp/ghl1613-carried`, exit 1). The numbers of `lost`
  lines and of `Pshortestpath failed` lines stay 2 and 1, 2 and 1, 34 and 34.
  Do not touch their `.svg` files.
- `src/layout/dot/__fixtures__/structs-sideport-lost.dot`: its comment says that
  the edge is lost. Correct the comment, and rename the file if it stays.

## Write-set

The files named above, and new fixtures beside them.

## Acceptance criteria

- Given the 8 tests, when they run, then they pass with values captured from the
  carried oracle, and each capture command is in the journal.
- Given the warnings of sites 1 and 3, `%5,%5` in genroute's message, and the
  side-port failure count, when the tests run, then each is still asserted.

**Observability:** N/A — no new observable operations.
**Rollback:** Reversible.
