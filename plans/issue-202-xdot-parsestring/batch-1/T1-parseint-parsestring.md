# T1: port parseInt and parseString's skip loop

## Context

`src/xdot/parse.ts` differs from `lib/xdot/xdot.c` (16.1.2) in two
functions on the path every xdot string takes (README table).
[AD-1](../decisions.md) fixes the skip, and [AD-2](../decisions.md) fixes the
int read. Native values come from libxdot, in
`../harness/native/parse-cases.txt`, one line per line of
`../harness/cases.txt`.

## Task

1. Write `src/xdot/parse-int-string.test.ts` first (red on the base), with
   SPDX header and a header comment citing #202 and `xdot.c:parseInt` /
   `parseString`. It holds one test per acceptance criterion below. Each test
   asserts the value libxdot gives. Use `parseXDot` + `sprintXDot` for whole
   strings, as the harness does, and `parseString` for direct cases.
2. `parseInt_` (`parse.ts:49`): use the AD-2 rule. Read the digits with
   `BigInt`, saturate at `LONG_MAX`/`LONG_MIN` (named module constants beside
   `ULONG_MAX`), and apply `BigInt.asIntN(32, …)`. Keep the null-on-no-digits
   arm. Add `/** … @see lib/xdot/xdot.c:parseInt */` (the inventory lists it as
   untagged).
3. `parseString` (`parse.ts:112`): replace `skipWs` + the `-` test with C's
   loop (AD-1). Update the comment block to say C skips any character, not
   only whitespace. Change the `@see` to `lib/xdot/xdot.c:parseString`. The
   current text names a `cgraph/xdot` path that does not exist.
4. `parseAlign` (`parse.ts:147`): add `@see lib/xdot/xdot.c:parseAlign` and
   nothing else (AD-3).
5. Run `bash plans/issue-202-xdot-parsestring/harness/compare-parse.sh` and
   journal the count. Expect 22/22 SAME on planning's cases, and SAME on every
   case appended since.
6. Run `npx vitest run src/xdot` and fix any existing test that pinned the old
   behaviour, with libxdot's line as evidence (push-forward rule).

## Write-set

`src/xdot/parse.ts`, `src/xdot/parse-int-string.test.ts` (new),
`src/xdot/parse.branch.test.ts` (only to correct a test that pinned the old
behaviour), `plans/issue-202-xdot-parsestring/decision-journal.md`.

## Read-set

`~/git/graphviz-16.1.2/lib/xdot/xdot.c:24-158`, `src/xdot/parse.ts:20-152`,
`src/xdot/parse.branch.test.ts:120-200`, `../harness/cases.txt`,
`../harness/native/parse-cases.txt`, [decisions.md](../decisions.md).

## Acceptance criteria

- Given `c 7 junk-#ff0000`, `c 7 x\y-#ff0000`, `c 7 \v\f-#ff0000` and
  `c 7 ÿ-#ff0000`, when parsed, then each gives one op printing
  `c 7 -#ff0000` with no parse-error flag.
- Given `c 7 abc F 1 -#ff0000 P 3 0 0 10 0 0 10`, then two ops print
  `c 7 -#ff0000 P 3 0 0 10 0 0 10`. Given `c 7 #ff0000 P 3 0 0 10 0 0 10` (no
  dash anywhere), and `… F 1 -X` (dash found, input then runs out), then
  `parseXDot` returns null.
- Given `F 14 5 xx-Times c 7 -#000000 T 10 10 0 20 1 -a`, then three ops print
  `F 14 5 -Times c 7 -#000000 T 10 10 0 20 1 -a`.
- Given counts `4294967303` and `-4294967289`, then the op reads `#ff0000`.
  Given `2147483648`, `4294967296` and `99999999999999999999`, then
  `parseXDot` returns null (the cast value is ≤ 0).
- Given text-op align `4294967295`, `2147483648` and `99999999999999999999`,
  then the op prints align `-1`. Given `4294967296` and
  `-99999999999999999999`, then it prints `0`. Given `-1`, then it prints `-1`.

## Quality bar

Exact-value assertions (`toBe` on the `sprintXDot` string, or `toBeNull`).
Complexity limits per the hook. Typecheck clean. No `any`.

## Observability requirements

N/A: no new observable operations. The `_background` warning text is unchanged.

## Rollback notes

Reversible: revert the commit.

## Commit

`fix(T1): port xdot parseint's int cast and parsestring's skip to '-'`
