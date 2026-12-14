<!-- SPDX-License-Identifier: EPL-2.0 -->

# T1: port parseString's copy loop

**Agent:** inline. **Depends on:** nothing.
**Commit:** `fix(T1): stop an xdot string at its byte count`

## Context

`src/xdot/parse.ts:parseString` adds a character's whole UTF-8 width at once, so the count can
pass its end. It also reads an escaped backslash as an escape prefix when a backslash stands
before it. C counts bytes and keeps an `escaping` flag.

## Write-set

| File | Change |
|---|---|
| `src/xdot/parse-string-bytes.test.ts` | new, written first |
| `src/xdot/parse.ts` | the loop, and `tail` through the gradient readers |
| `harness/cases.txt`, `harness/native/cases.txt` | only if you add a case |

## Read-set

- `xdot.c:113-150` (carried 16.1.3)
- `src/xdot/parse.ts:140-285` and `:318-335`, `:413-433`
- [decisions.md](../decisions.md), AD-1 to AD-4
- `src/xdot/parse-int-string.test.ts:36-68` (how a test reads harness files)

## Interface contract

```ts
/** `cut`: bytes of a partial character that C kept after `val`; 0 when the count ended cleanly. */
type StringResult = { val: string; pos: number; cut: number } | null;

// In XdotParser:
/** The copy loop. `end` is the index after the copied text, or of the cut character. */
// As built (journal, T1): no `cut`; `owed` and `end` give it, and parseString returns it.
static copyCounted(s: string, start: number, len: number): { end: number; owed: number };
/** `tail`: bytes C's string holds after the end of `s` (the `cut` of the string `s` came from). */
static parseString(s: string, pos: number, tail?: number): StringResult;
static parseXDotColorAt(s: string, pos: number, tail?: number): PR<XdotColor>;
// linGradient, radGradient and parseStops take `tail` too and hand it to parseString.
```

The loop, per character: stop, with `owed` left, when the character has more bytes than are owed;
otherwise an unescaped `\` sets `escaping` and costs nothing, and anything else clears
`escaping` and costs its bytes. `parseString` is NULL when `owed > tail` after the loop.

The module's exported `parseString` (tests use it) keeps returning `{ val, pos }`, so
`parse.branch.test.ts` and `parse-int-string.test.ts` do not change.

## Steps

1. Write the tests below; see them fail.
2. Port the loop. Keep the existing comments that still hold (why the count is bytes; NULL when the
   input ends early) and cite `xdot.c` at its 16.1.3 lines, in `skipPastDash` too.
3. In `copyCounted`'s comment, say what happens to the partial character and link A16 of
   `docs/known-divergences.md`.
4. Run both harness scripts.

## Harness

```
node plans/issue-330-xdot-cut-in-character/harness/compare-strings.mjs cases
node plans/issue-330-xdot-cut-in-character/harness/compare-strings.mjs fuzz 20000
npx esbuild src/index.ts --bundle --format=esm --outfile=$TMPDIR/i330-head.mjs
node plans/issue-330-xdot-cut-in-character/harness/compare-probes.mjs $TMPDIR/i330-head.mjs
```

A native string that ends inside a character is compared without its partial bytes. To add a
case, append to `cases.txt`, build `xdot-strings` with `build-native.sh <dir>`, and write its
output on `cases.txt` to `native/cases.txt`. Do not put a tab or a line break in a case.

## Acceptance criteria

- Given each line of `cases.txt`, when parsed, then the op count, the error flag and the strings
  equal `native/cases.txt`, less a partial character at a string's end.
- Given `T 1 2 0 5 1 -ÿ c 7 -#ff0000`, when parsed, then there is one op, its text is `""`, and
  `XDOT_PARSE_ERROR` is set. Given `T 1 2 0 5 3 -ÿÿ`, then the text is `ÿ` and the flag is set.
  Given `T 1 2 0 5 2 -中x`, then the text is `""`. (The ruling's rows.)
- Given a four-byte character, when the count ends after one, two or three of its bytes, then
  the text is `""`; after four, the next op parses.
- Given `c 17 -[0 0 1 1 1 0 1 -ÿ`, when parsed, then there is one gradient op with a stop colour
  `""`; with an inner count of 2 the result is null. The same for a radial gradient
  (`C 21 -(0 0 1 1 1 2 1 0 1 -ÿ`).
- Given `T 1 2 0 5 2 -\\\\ c 7 -#ff0000` (four backslashes), when parsed, then there are two ops and
  no error.
- Given `probes/stored-slash.gv` and `probes/stored-cut.gv`, when rendered as json, then
  `_tldraw_` has the text `foo\\\\bar` (four backslashes) and the `c` op after it, and the text
  `a` as its last op.
- Given an escape in the input (`decodeBytes` of `T 1 2 0 5 1 -\xC3 c 7 -#ff0000`), when parsed,
  then there are two ops and the text is the escape.

Write literal expected values from libxdot, not from the port.

## Observability

N/A: no new observable operations.

## Rollback

Reversible: revert the commit.

## Quality bar

Gates 1 and 2 green, with no existing test changed. All three harness runs pass. Each function
has its `@see`; `parse.ts` stays under 500 lines.
