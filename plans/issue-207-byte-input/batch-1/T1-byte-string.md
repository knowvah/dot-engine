# T1: byte-string primitive at every byte site

## Context

[AD-1](../decisions.md#ad-1): an invalid input byte is carried as U+DC00 +
byte. Every place that turns a string into UTF-8 bytes must write an escape
back as its one raw byte. Today each site calls `new TextEncoder().encode`
or counts UTF-8 widths by hand, which turns a lone surrogate into 3 bytes.

## Task

1. Create `src/common/byte-string.ts` (SPDX header; `@see` the C each
   function stands for where one exists):
   - `decodeBytes(b: Uint8Array): string`: UTF-8 with one escape per byte not
     in a well-formed sequence (WHATWG validity; escape each byte of a
     maximal invalid subpart separately).
   - `encodeBytes(s: string): Uint8Array`: U+DC80-U+DCFF unpaired → the raw
     byte; any other unpaired surrogate → `EF BF BD` (what `TextEncoder`
     writes); everything else as `TextEncoder`.
   - `byteLength(s: string): number`, equal to `encodeBytes(s).length`
     without allocating.
   - `toWellFormed(s: string): string` (AD-2; used by T2).
2. Replace each site, keeping its behaviour for well-formed strings:
   `textmeasure.ts` `utf8Bytes`; `xdot-ops.ts` `utf8Len`; `xdot/parse.ts`
   `cpByteLen` (escape = 1, [AD-8](../decisions.md#ad-8)); `map.ts`
   `agstrcanonText` (encode, and decode its output bytes with `decodeBytes`
   so a raw byte stays a raw byte); `json.ts` `latin1Reencode`;
   `htmltable-attr-warn.ts` `sides`; `htmltable-lex-expat.ts` `byteLength`;
   `scan-token.ts` `firstBytes` (decode with `decodeBytes`).
3. `grep -rn "TextEncoder\|TextDecoder" src --include=*.ts | grep -v test`
   must list only `byte-string.ts` afterwards, or journal why a site stays.

## Write-set

`src/common/byte-string.ts`, `src/common/byte-string.test.ts` (new); the
eight files in step 2 and their existing `*.test.ts` files.

## Read-set

`src/common/textmeasure.ts:120-210`, `src/render/dot/xdot-ops.ts:150-300`,
`src/render/map.ts:180-260`, `src/render/json.ts:630-650`,
`src/parser/scan-token.ts:250-265`, `src/xdot/parse.ts:140-160`;
`lib/common/textspan_lut.c:estimate_text_width_1pt`,
`plugin/core/gvrender_core_dot.c:xdot_str_xbuf`,
`lib/cgraph/write.c:_agstrcanon` (all under `~/git/graphviz-16.1.2`).

## Interface contracts (outputs, consumed by T2-T4)

```ts
export function decodeBytes(b: Uint8Array): string;
export function encodeBytes(s: string): Uint8Array;
export function byteLength(s: string): number;
export function toWellFormed(s: string): string;
```

## Observability

N/A (pure functions, no logging).

## Rollback

Reversible. Behaviour for well-formed strings is unchanged by construction.

## Acceptance criteria

- Given every byte array 0x00-0xFF of length 1, every 2-byte array, and a
  sample of 3- and 4-byte arrays (overlong, encoded surrogate, > U+10FFFF,
  truncated), when `encodeBytes(decodeBytes(b))`, then it equals `b`.
- Given a well-formed buffer, when `decodeBytes`, then it equals strict
  `TextDecoder` output; given a well-formed string, `encodeBytes` equals
  `TextEncoder` and `byteLength` equals its length.
- Given `"\uDC80"` (an escape), when `utf8Len` / `estimate_text_width_1pt`
  run, then they count 1 byte and one space width.
- Given `"a\uD800b"` (an unpaired high surrogate), when `encodeBytes`, then
  `61 EF BF BD 62`.
- Given gates 1-4, then green with no golden or corpus change (stop 4).
