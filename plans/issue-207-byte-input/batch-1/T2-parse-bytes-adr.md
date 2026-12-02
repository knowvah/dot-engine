# T2: `parse(Uint8Array)`, `encodeBytes`, ADR-0005

## Context

[AD-2](../decisions.md#ad-2), [AD-3](../decisions.md#ad-3),
[AD-9](../decisions.md#ad-9). The ruling makes `parse` take bytes and asks
for an ADR; string input must not change.

## Task

1. `src/parser/index.ts` `parse(src: string | Uint8Array)`: a `Uint8Array`
   goes through `decodeBytes`; a string through `toWellFormed`; anything else
   keeps throwing `invalidArgType` (expected type names both). Error
   locations (`offset`, `line`, `column`) stay offsets into the decoded
   string; say so in the TSDoc.
2. `src/api/builder.ts`: apply `toWellFormed` to every string that enters the
   graph (names, attribute keys and values, html values) at the public
   methods, so builder input keeps AD-2's promise.
3. `src/index.ts`: export `encodeBytes` (TSDoc: write a render's output for
   byte input; for string input it equals `TextEncoder`).
4. `README.md`: the `parse` signature (line ~403) and one paragraph on byte
   input and `encodeBytes`; the error table row for `parse(non-string)`.
5. `docs/adr/0005-byte-faithful-input.md`, status **Proposed**, format of
   ADR-0004 (SPDX comment, Status, Context, Decision, Consequences). Carry
   AD-1 to AD-5 and AD-7, the ruling (#207, 2026-11-16), the residual cases
   (AD-4's latin1 multi-byte sequence, AD-5's entity values, HTML labels with
   invalid bytes), and the rollback (revert; additive API).

## Write-set

`src/parser/index.ts`, `src/parser/index.test.ts`, `src/api/builder.ts`,
`src/api/builder.test.ts` (or the closest existing builder test),
`src/index.ts`, `src/index.test.ts`, `README.md`,
`docs/adr/0005-byte-faithful-input.md` (new). If a public-API snapshot or
docs-site page lists exports and its test fails, update that file (stop 1
exemption: a fitness table the gates name).

## Read-set

`src/parser/index.ts:230-290`, `src/api/builder.ts`, `src/index.ts:120-190`,
`docs/adr/0004-graphviz-16.1.2-oracle.md`, `src/errors.ts` (`invalidArgType`).

## Interface contracts

Input: T1's `decodeBytes`, `toWellFormed`, `encodeBytes`.
Output (consumed by T3, T4): `parse(src: string | Uint8Array): Graph`;
`encodeBytes` reachable from the root bundle.

## Observability

N/A.

## Rollback

Reversible (additive overload and export).

## Acceptance criteria

- Given the bytes of `digraph { a [label="x\x80y"] }`, when
  `render(parse(bytes), 'dot', {engine:'dot'})` and `encodeBytes` of it, then
  the `label` value in the output holds the raw byte `0x80`.
- Given a well-formed string and the same text as UTF-8 bytes, when parsed
  and rendered to svg, then both outputs are identical.
- Given a string with an unpaired `\uDC80` in a label, when rendered, then
  the layout equals the base's and `TextEncoder` of the output equals the
  base's bytes.
- Given `parse(42)`, then `TypeError` `ERR_INVALID_ARG_TYPE`.
- Given gates 1-4, then green.
