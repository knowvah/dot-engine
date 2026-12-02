# T1: checkpath and polygon-builder diagnostics (#227, #229)

## Task

Port four `agerrorf` calls the port drops, each before the early return it
already takes (AD-1, AD-2):

1. `checkPath` box 0 (`src/common/splines-routespl.ts:202`): C
   `routespl.c:619-624`: `agerrorf("in checkpath, box 0 has LL coord > UR coord\n")`,
   `printpath(thepath)`, return 1.
2. `checkPath` box `bi + 1` (`:207`): C `:625-631`:
   `agerrorf("in checkpath, box %zu has LL coord > UR coord\n", bi + 1)`,
   `printpath`, return 1.
3. `addForwardCorner` (`:322`): C `:336-342`:
   `agerrorf("in routesplines, illegal values of prev %d and next %d, line %d\n", prev, next, __LINE__)`
   with `__LINE__` = 340.
4. `addReverseCorner` (`:342`): C `:369-376`, same text, `__LINE__` = 374.

`printPath` already exists (#151) and writes to `console.error` like C's
`fprintf(stderr)`. Add the two line constants to
`src/common/splines-constants.ts` (AD-2).

## Tests first (red, then green)

- `checkPath` with box 0 inverted (after the degenerate filter: give it real
  height and width, e.g. `ll.x > ur.x` by more than 0.01): returns `true`,
  agerr receives `Error: in checkpath, box 0 has LL coord > UR coord\n`, and
  `console.error` receives `printPath`'s lines (box count, each box with
  `%.5g`, both ports). Same for box 1 and box 2 (message index is `bi + 1` of
  the compacted list: put a degenerate box before the bad one so the index is
  the compacted one, as in C).
- Forward illegal: `routeSplines` on #229's 2723 boxes
  (`[-157,-302.4 .. 112,-302.4]`, `[-157,-302.4 .. 526,-297.4]`,
  `[299,-297.4 .. 526,-284.4]`, or the boxes the S1 route dump gives on
  `tests/2723.dot`) returns `null` and prints
  `Error: in routesplines, illegal values of prev 1 and next 1, line 340`.
- Reverse illegal: find a box list that passes the forward loop and fails the
  reverse one (for a middle box, forward reads `prev` from the left neighbour
  and `next` from the right, reverse the opposite; equal `ll.y` values break
  the symmetry: e.g. left neighbour higher and right neighbour equal, after
  `routeSplinesInternal`'s flip). A small brute-force search over 3-box lists
  in the test file's helper is fine. Assert `line 374` and that C would do the
  same: no native input is known, so the expectation is C's format string;
  journal that.
- `flat-2723.test.ts`: pin the whole stderr to native 16.1.2's
  (`plans/issue-323-routespl-audit/harness/native/c229-2723.err`: the
  `illegal values … line 340` line, then `Error: lost 415 407 edge`). Keep the
  drawing pin as it is: native 16.1.2 prints no drawing (#299); update the
  file's header comment, which says "pin it when #229 lands".

## Write-set

`src/common/splines-routespl.ts`, `src/common/splines-constants.ts`,
`src/common/splines-routespl.test.ts` or a new
`src/common/splines-routespl-diagnostics.test.ts`,
`src/layout/dot/flat-2723.test.ts`.

## Read-set

- `~/git/graphviz-16.1.2/lib/common/routespl.c:297-386, 597-726`
- `src/common/splines-routespl.ts:160-224, 305-365`
- `src/common/agerr.ts:170-200` (agerrorf appends the newline; how tests
  capture: `agseterrf`, as `src/layout/dot/routing-failure-once.test.ts` does)
- `decisions.md#ad-1`, `#ad-2`

## Acceptance

- Given box 0 inverted, when `checkPath` runs, then it returns `true` and
  stderr is C's error line plus `printpath`'s dump.
- Given the 2723 boxes, when `routeSplines` runs, then it returns `null` and
  agerr gets `in routesplines, illegal values of prev 1 and next 1, line 340`.
- Given a reverse-only failing box list, then the message ends `line 374`.
- Given `tests/2723.dot`, when the port lays it out, then its stderr equals
  native 16.1.2's byte for byte.
- `npm run typecheck` and `npm test` pass.

## Observability / rollback

N/A — no new observable operations beyond stderr text. Reversible.

## Commit

`fix(T1): report checkpath's inverted boxes and the illegal prev/next`
