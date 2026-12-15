<!-- SPDX-License-Identifier: EPL-2.0 -->

# T1: `scanfUnsigned` and both `sortv` reads

**Agent:** inline. **Depends on:** none.
**Commit:** `fix(pack): read sortv with %u as putGraphs does`

## Context

16.1.3 `putGraphs` (`lib/pack/pack.c:906-914`):

```c
pinfo->vals = gv_calloc(ng, sizeof(packval_t));
for (size_t i = 0; i < ng; i++) {
  const char *const s = agget(gs[i], "sortv");
  unsigned v;
  if (s && sscanf(s, "%u", &v) > 0)
    pinfo->vals[i] = v;
}
```

The port's two copies read `parseInt(s, 10)` and keep it only when it is `>= 0`. Under
`packmode="array_u"`, `sortv="-1"` on component 0 is 4294967295 in C and sorts last; the
port reads 0. `sscanf` returns EOF on `""` and 0 on no digit: both leave the 0.

## Write-set

| File | Change |
|---|---|
| `src/common/scan-unsigned.ts` | new: `scanfUnsigned` (AD-1, AD-2) |
| `src/common/scan-unsigned.test.ts` | new: one case per row of `../decisions.md#measured-sscanf-u` |
| `src/layout/pack/index.ts` | `putGraphs`, lines 223-227: call `scanfUnsigned`; `@see` stays |
| `src/layout/dot/pack-components.ts` | `packComponentsClusterAware`, lines 388-393: the same |
| `src/layout/pack/index.branch.test.ts` | the case at lines 442-454: new expectations |
| `src/layout/dot/pack-components.branch.test.ts` | the case at lines 146-158: new expectations |
| `src/layout/pack/sortv-unsigned.test.ts` | new: three twopi drawings against native |
| `src/layout/pack/__fixtures__/sortv-365-{m1,big,cap}.native-16.1.3.svg` | new, captured |

## Read-set

`src/common/scan-doubles.ts:1-60` (module model), `src/xdot/strtod.ts:37` (`isSpace`),
`src/xdot/parse.ts:18-29,60-125` (`magnitude`, `parseUInt_`: the arithmetic to mirror),
`src/layout/pack/index.ts:208-232`, `src/layout/dot/pack-components.ts:376-398`,
`src/layout/dot/merge-weight-2750.test.ts` (fixture test model: header comment,
`comparable()`). Decisions AD-1, AD-2, AD-3 in `../decisions.md`.

## Task

1. **Red.** Write `scan-unsigned.test.ts` from the measured table (every row, including
   the four cap rows, built with `'0'.repeat(n)`), the two branch-test changes and
   `sortv-unsigned.test.ts`. Run them and see them fail.
2. **Fixtures.** With the oracle (`ORACLE_DOT_BIN`, `GVBINDIR=ORACLE_GVBINDIR_ALL` from
   `test/corpus/oracle-paths.mjs`), `-Ktwopi -Tsvg`, capture

   ```
   graph G { pack=1; packmode="array_u"; sortv=1; subgraph _cc_0 { sortv="<X>" } a -- b; c -- d; e -- f; }
   ```

   with `<X>` = `-1` (`m1`), `4294967296` (`big`), and 512 `0` then `9` (`cap`). State in
   the test header how they were made, as `merge-weight-2750.test.ts` does.
3. **Port** `scanfUnsigned(s)`:
   - skip leading `isSpace` characters (not counted); at the end of `s`, return null (EOF);
   - the field is at most the next 512 characters (`DARWIN_SCANF_FIELD_MAX`, AD-2);
   - inside it: an optional `+` or `-`, then decimal digits; no digit is null;
   - the value is `strtoumax` of the field: a magnitude past 2^64 - 1 is 2^64 - 1 (either
     sign); otherwise a `-` negates modulo 2^64; then keep the low 32 bits.
   - Count the digits after leading zeros before building a `bigint`, as `magnitude`
     does (more than 20 is past 2^64 - 1).
4. Both sites: `const s = g.attrs.get('sortv'); return s === undefined ? 0 : (scanfUnsigned(s) ?? 0);`
   with a one-line comment: C's `calloc`ed `vals` keep 0 when `sscanf` matches nothing.
5. Branch tests: `index.branch.test.ts` expects `[3, 4294967295, 0, 0]` for `3`, `-1`,
   `abc`, missing; `pack-components.branch.test.ts` expects `[5, 4294967293, 0]` for `5`,
   `-3`, missing. Update the comments that say "negative -> 0".

## Acceptance criteria

- Given each input of the measured table, when `scanfUnsigned` reads it, then it returns
  macOS's `v`, or null where `r` is 0 or -1.
- Given `sortv` values `3`, `-1`, `abc` and none in array mode with `PK_USER_VALS`, when
  `putGraphs` runs, then `pinfo.vals` is `[3, 4294967295, 0, 0]`.
- Given components with `sortv` `5`, `-3` and none, when `layoutAndPack` runs in array mode
  with `PK_USER_VALS`, then `pinfo.vals` is `[5, 4294967293, 0]`.
- Given the three graphs of step 2, when rendered with twopi, then each svg equals its
  fixture.
- Given `packmode` without `u`, then `pinfo.vals` stays null (the existing cases pass
  unchanged).

## Quality bar

Red tests first. Then `npm run typecheck` and
`npx vitest run src/common src/layout/pack src/layout/dot/pack-components.branch.test.ts`
green. Keep `@see lib/pack/pack.c:putGraphs` on both sites. SPDX header on new files.

## Observability

N/A: no new observable operations.

## Rollback

Reversible: revert the commit.
