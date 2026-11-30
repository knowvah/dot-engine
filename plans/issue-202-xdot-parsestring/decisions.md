# Decisions: issue #202

## Architecture decisions (pre-made)

**AD-1: the skip loop is C's loop, with string end standing in for `'\0'`.**
After `parseInt_`, advance `cur` while `cur < s.length && s[cur] !== "-"`. If
`cur === s.length`, return null. Otherwise step past the `-`. The existing
`skipWs` call goes, because C has no whitespace skip here. The loop skips
everything up to the dash: whitespace, letters, backslashes, multi-byte
characters, and text that looks like the next op (`c 7 abc F 1 -#ff0000` reads
`#ff0000`; libxdot agrees, `harness/native/parse-cases.txt` line 5). End of
string is C's `'\0'`, the convention the copy loop already uses
(`parse.ts:130`). The port does not treat an embedded NUL as an end.
*Consequence:* inputs the writer emits (`<n> -<text>`) parse as before. Gate 5
checks this on the smoke set.

**AD-2: `parseInt_` is `strtol(base 10)` cast to `int`, on LP64.**
C reads leading `isspace` characters (the existing `skipWs`, which is
`gv_isspace`, the same set), an optional sign, and decimal digits. No digit
means null, as now. The magnitude is read with `BigInt`, as `parseUInt_`
does. A value above `LONG_MAX` (2^63−1) saturates to `LONG_MAX`, and one below
`LONG_MIN` saturates to `LONG_MIN`. The `int` cast is
`Number(BigInt.asIntN(32, v))`. libxdot confirms the rule on these inputs:
`4294967303`→7, `-4294967289`→7, `2147483648`→−2^31, `4294967296`→0,
`99999999999999999999`→−1, `-99999999999999999999`→0 (`harness/cases.txt` and `native/parse-cases.txt`).
*Added at the review:* a run of more than 19 digits after its leading zeros
is past `LONG_MAX` whatever its digits are, so it saturates without a `BigInt`
(`magnitude` returns null). The result is the same as the `BigInt` path's
(`cases.txt` 45-56), and the cost stays linear in the run's length.
`parseUInt_` takes the same helper with 20 digits.
*Consequence:* `parseString`'s `i <= 0` and `parseAlign`'s sign test see C's
value. A Windows (LLP64) native would saturate at 2^31−1 instead. The oracle
is macOS arm64, and the port follows it.

**AD-3: `parseAlign` needs no structural change.** C's `parseAlign` reads `i`
uninitialised when `parseInt` fails, then returns NULL, and `parseOp`'s `CHK`
rejects the op. The port's early `return null` gives the same result. Only
its `@see` and a test per sign branch through the new `parseInt_` are added.
*Corrected at the review:* `i` is not uninitialised. C's `parseInt` stores
`(int)strtol(…)` in it before it tests `s == endp` (`xdot.c:38-39`), so `i` is
0 and `parseAlign` sets `xd_center` before it returns the NULL. The decision
stands, and the comment in `parse.ts` now says this.

**AD-4: oracle for parse semantics is libxdot itself, not `dot`.** The only
`dot` entry point for hand-written xdot is `_background` (the renderer
overwrites input `_draw_` attributes). Native segfaults on a `T` op there, so
`dot` cannot show the text and align rows. `harness/xdot-native.c` calls
`parseXDot` and `sprintXDot` from the carried build's libxdot, and
`harness/xdot-port.ts` does the same with the port's functions. Each test pins
a value read from `harness/native/parse-cases.txt`. The `_background` probes
remain as the end-to-end check, covering stdout, json and stderr.

## Baseline (planning, `b76a8828`)

- `npm run typecheck` exit 0. `npm test`: 624 files, 15877 tests, all pass.
- `compare-parse.sh`: 10/22 SAME ([harness/results-base.txt](harness/results-base.txt)).
- `compare-probes.sh` on the base bundle: 6/12 SAME ([harness/probes-base.txt](harness/probes-base.txt)).

## Rollback

Reversible: revert the squashed commit. The `issue-202/pre-squash` tag keeps
the per-task history. No data, API or format contract changes, because the
parser accepts a superset of what it accepted before. The one narrowing is
counts past int range, which now wrap as in C.

## Operational readiness

N/A for SLIs, dashboards and on-call: this is a library parse function with
no service, deploy or runtime telemetry. Load envelope: the same per-op cost
(one extra loop over the bytes between the count and the dash, which is zero
for writer output). No feature flag, and no published API shape changes.

## Auto-confirmed (unattended)

| Phase | Decision | Rejected | Evidence |
|---|---|---|---|
| 1 | Lightweight scan; `docs/architecture/overview.md` is 415 commits old | Reuse the stale overview | `git rev-list --count` |
| 2 | Write-set `src/xdot/parse.ts` + xdot tests. No other `src/` file parses an xdot string (`grep` of `!== "-"` and `parseString` outside `src/xdot/`) | Touch `init-xdot.ts` for the `%1` name | the name is `emit.c:init_xdot`, a separate function; filed on #319 |
| 3 | AD-2: include `parseInt` | Fix `parseString` only and file `parseInt` | inventory `gap=1` on `xdot.c:parseInt`; it is `parseString`'s callee on the same input; 7 of the 12 DIFFs are parseInt's |
| 3 | AD-4: libxdot harness as the unit oracle | `dot -Txdot` only | native segfault on `T` in `_background` (lldb: `emit_graph`, address 0) |
| 5 | Two tasks: T1 code + tests, T2 verify + squash | Split parseInt and parseString into two tasks | both write `parse.ts`; one task is about 15 minutes |
| 6 | Stops as in the README | Extra stop on json key order | the json compare is deep-equal; key order is the library's json, not this change |
