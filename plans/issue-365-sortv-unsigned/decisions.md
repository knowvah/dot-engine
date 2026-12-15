<!-- SPDX-License-Identifier: EPL-2.0 -->

# Decisions: issue #365

## Auto-confirmed (unattended)

Planned without a reviewer on 2026-12-14. Each decision took the recommendation.

### AD-1: one shared `scanfUnsigned` in `src/common`

New `src/common/scan-unsigned.ts` exports

```ts
/** sscanf(s, "%u", &v) > 0 ? v : null, as macOS libc reads it. @see lib/pack/pack.c:putGraphs */
export function scanfUnsigned(s: string): number | null
```

Both `putGraphs` and `packComponentsClusterAware` call it as
`s === undefined ? 0 : (scanfUnsigned(s) ?? 0)`. C's `vals` is `calloc`ed, so an
unmatched or missing value stays 0. `src/common/scan-doubles.ts` is the model: C's `sscanf`
reads, kept beside the code that uses them, and importing the lexer helpers from
`src/xdot/strtod.ts` (`isSpace`).

Rejected:
- Exporting xdot's `XdotParser.parseUInt_` (`src/xdot/parse.ts:114`). It ports `strtoul`
  with an end pointer, not `sscanf`: it has no field cap (AD-2), it is a private static of
  the xdot parser, and layout code would import from `xdot`.
- Inlining the parse at both sites: two copies of the wrap and saturation arithmetic.

Keep `parseUInt_` unchanged. The two share the `strtoumax` arithmetic (magnitude, wrap
modulo 2^64, saturation to 2^64 - 1, low 32 bits). Copy `parseUInt_`'s approach of
capping the digit count before building a `bigint`; do not refactor xdot here.

### AD-2: follow macOS libc, 512-character field cap included

macOS and glibc agree on every input except a field over 512 characters. Darwin's
`vfscanf` copies at most 512 characters of the field (sign and leading zeros count,
leading white space does not) into its buffer before it calls `strtoumax`. glibc has no
cap. The oracle is the macOS carried build (ADR-0006), and the port already follows
macOS where libc differs (its libm models), so `scanfUnsigned` caps the field at 512.

Rejected: glibc's behaviour. It differs from the oracle on those inputs, and the
corpus walks would report it.

Name the cap as a constant with a comment that says it is Darwin's `BUF - 1` and that
glibc reads the whole field. T3's agent note records the platform difference.

### AD-3: `cmpByUserVals` and the sort stay

`ucmpf` returns -1, 0 or 1; `cmpByUserVals` (`src/layout/pack/array-pack.ts:96`) returns
the difference. Values are integers in [0, 4294967295], so the difference is exact and has
the same sign. `gvQsort` (`src/util/bsd-qsort.ts`) tests only the sign (`< 0`, `<= 0`,
`> 0`, `>= 0`, `=== 0`). The forged run (below) sorts 4294967295 as native does.

### AD-4: dot's `_cc_<n>` reuse is #349's, not this mission's

C's `cccomps` (`lib/pack/ccomps.c:470-471`) calls `agsubg(g, name, 1)`, which returns a
user's subgraph `_cc_<n>` with its attributes. The port's `cccompsWithClusters`
(`src/layout/dot/pack-components.ts:146-175`) builds a new subgraph with `buildSubgraph`.
`ccomps` and `pccomps` (`src/layout/pack/ccomps.ts:componentSubgraph`) already reuse it
(part-9 follow-up 115), which is why twopi, sfdp and neato reach the new read and dot does
not. On `digraph{pack=1;packmode="array_u";subgraph _cc_0{sortv="7"} a->b;c->d;e->f}` native
puts component 0 last; the port keeps the order of all-zero values.

T1 ports the dot site and unit-tests it with attributes set on the components, as the
existing branch test does. T2 adds this symptom to #349 (same C function), as the queue
rules say. The dot probes stay as on the base.

Rejected: fixing the reuse here. It is another function and a dot behaviour change
outside `sortv`, and #349 is open on `cccomps`.

## Measured `sscanf("%u")`

Probe program: `harness/sscanf-u.c` (macOS `cc`, and glibc in the local
`graphviz-ci:ubuntu-24.04` image with `--network none`). `v` starts at 12345.

| Input | r | macOS `v` | glibc `v` |
|---|---|---|---|
| `-1` / `-2` | 1 | 4294967295 / 4294967294 | same |
| `4294967295` / `4294967296` / `4294967303` | 1 | 4294967295 / 0 / 7 | same |
| `18446744073709551615` / `18446744073709551616` | 1 | 4294967295 / 4294967295 | same |
| `-18446744073709551615` / `-18446744073709551616` / `-4294967296` | 1 | 1 / 4294967295 / 0 | same |
| ` 7` / `+7` / `7x` / `1e3` / `3.9` / `0x10` | 1 | 7 / 7 / 7 / 1 / 3 / 0 | same |
| `" \t\n-3"` | 1 | 4294967293 | same |
| `x` / `-` / `+` / `- 3` | 0 | unset | same |
| `""` / `" \t\n"` | -1 (EOF) | unset | same |
| `"\v\f\r5"` | 1 | 5 | same |
| `-` + 26 `9` | 1 | 4294967295 | same |
| 600 spaces + `5` | 1 | 5 | 5 |
| 600 spaces + 511 `0` + `78` | 1 | **7** | 78 |
| 512 `0` + `9` | 1 | **0** | 9 |
| 600 `0` + `5` | 1 | **0** | 5 |
| 511 `0` + `78` | 1 | **7** | 78 |
| `-` + 510 `0` + `12` | 1 | **4294967295** (field `-0…01`) | 4294967284 |
| `+` + 510 `0` + `12` | 1 | **1** | 12 |
| 505 `0` + `4294967297` | 1 | **4294967** | 1 |
| 502 `0` + `4294967297` (512 chars) | 1 | 1 | 1 |
| 510 `1` + `x` / 600 `1` | 1 | 4294967295 | same |
| 28 `0` + `4294967297` | 1 | 1 | same |

## Planning evidence

`harness/planning-eval.txt`: each probe of `harness/probes.txt` and `harness/dot-probes.txt`
is `sortv=1` on the root and `sortv="<X>"` on `_cc_0` (`_neato_cc0` for neato), three
components, `packmode="array_u"`. Keys in order: `m1` `-1`, `m2` `-2`, `big` `4294967296`,
`sp` `" \t-3"`, `plus` `+7`, `tail` `7x`, `huge` `18446744073709551616`, `cap` 512 `0` +
`9`, `neg4g` `-4294967296`, `empty` `""`. `base` is the port at `6e664e1e` against
native `-Tplain`; `forged` is the port given C's value of `<X>` in its place.

- twopi, sfdp, neato: base differs on `m1`, `m2`, `big`, `sp`, `cap` (15 of 30); forged
  equals native on 30 of 30.
- dot: base and forged give the same result on every row: equal to native on `big`,
  `cap`, `neg4g` and `empty`, different on the other 6. The value never reaches dot's read
  (AD-4), and the port's dot components do not copy the root's `sortv=1` either, so every
  component sorts as 0. Native puts `_cc_0` first when C's value is below 1, which is the
  all-equal order; those are the 4 rows that match.

## Operational readiness (auto-confirmed)

- Observability: N/A, library code with no new operations.
- Rollback: Reversible (revert the commit). No data, API or schema change.
- Scale: one parse per component per layout; the 512-character cap bounds the cost.
- Backwards compatibility: output changes only for `packmode` with the `u` flag and a
  `sortv` that is negative, past 2^32, or with leading white space, as native does.

## Baseline (2026-12-14, `6e664e1e`)

`npm run typecheck` exit 0; `npm test` 699 files, 18318 tests, exit 0. No lint script.

Harness run in planning (`compare.mjs`, svg, a bundle of `6e664e1e`): `probes.txt` non-zero
(15 lines) on exactly the 15 rows above, 0 on the rest; `dot-probes.txt` 18 on 6 rows, 0 on
`big`, `cap`, `neg4g`, `empty`; `reach.txt` 0 on 35 rows, 13 on `sfdp|@1896`. The forged
`m1` twopi svg equalled native's after `comparable()`'s three replaces.
