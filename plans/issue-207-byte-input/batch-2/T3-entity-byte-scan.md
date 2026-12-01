# T3: `htmlEntityUTF8` byte scan, `latin1ToUTF8`, charset dispatch

## Context

`lib/common/utils.c:htmlEntityUTF8` (16.1.2) walks bytes. Below 0xC0 a byte
is copied as itself (`uc = 0`: ASCII, and naked trail bytes 0x80-0xBF). A
lead byte 0xC0-0xF7 copies its `uc` continuation bytes; at the first byte
that is not a continuation it warns once per graph (`Invalid %d-byte UTF8
found in input of graph %s - treated as Latin-1. Perhaps "-Gcharset=latin1"
is needed?`, `uc + 1`) and `cvtAndAppend`s the byte it holds, which is the
lead or, past the first continuation, the last continuation copied (for
`E2 82 78` C writes `E2 C2 82 78`). A byte ≥ 0xF8 warns `UTF8 codes > 4
bytes are not currently supported (graph %s) - treated as Latin-1. Perhaps
"-Gcharset=latin1" is needed?` and is converted. `&` starts an entity only
when `uc == 0`. One `warned` flag serves both warnings.
`latin1ToUTF8` converts each byte and entity value to 1-3 UTF-8 bytes.

Port the byte scan exactly: `encodeBytes`, C's loop on bytes, `decodeBytes`
([AD-1](../decisions.md#ad-1)). Entity values keep the current character
output ([AD-5](../decisions.md#ad-5)). `latin1ToUTF8` per code unit and the
charset dispatch at the three C sites: [AD-4](../decisions.md#ad-4).
Warning state: [AD-6](../decisions.md#ad-6).

## Task

1. `src/common/html-entities.ts`: `htmlEntityUTF8(s, g)` as above, with both
   `agwarningf` calls and `cvtAndAppend`; `latin1ToUTF8(s)`. `@see` both C
   functions. Update the doc comments that say Latin-1 is decoded by the
   caller.
2. Dispatch on `g.info.charset` (`CHAR_LATIN1` from `graph-init.ts`) at:
   `make-label.ts` plain path (`labels.c:170-177`); `subst.ts`
   `preprocessTooltip`, which gains the object or graph so it can read the
   charset (`emit.c:preprocessTooltip`), and its callers `gvc/anchor.ts:47`
   and `poly-gencode.ts:298`; the plain-text fallback of a failed HTML label
   (`htmltable.c:1840-1846`) wherever the port has it (find it from
   `htmltable-label.ts`; if the port has no such fallback, journal that and
   leave it).
3. Warning state per AD-6, with `registerRenderState` and the
   `docs/process-statics.md` row. Add rows to `test/corpus/failure-sites.json`
   if its test asks for every `agwarningf`.
4. A test per branch, expected values from the carried oracle (plaintext
   node, `margin=0`, Times 14, `-Tplain` width, and stderr). The #207 probe
   table is the start: suffix none / `80` / `9C` / `A0` / `BF` / `80 80` /
   `C2 80` / stray lead `D2`; add `E2 82 78`, `F0 9F 98` + `x`, `F8`, `FF`,
   an `&amp;` right after a stray byte, two warnings in one graph (printed
   once), and one in each of two renders (printed in each). Write the probe
   inputs with `printf` into `$TMPDIR`; tests feed the same bytes to
   `parse(Uint8Array)`.

## Write-set

`src/common/html-entities.ts`, `src/common/html-entities.test.ts`,
`src/common/make-label.ts`, `src/common/subst.ts`, `src/gvc/anchor.ts`,
`src/common/poly-gencode.ts`, `src/common/htmltable-label.ts` and their
`*.test.ts` files, `docs/process-statics.md`,
`test/corpus/failure-sites.json`.

## Read-set

`~/git/graphviz-16.1.2/lib/common/utils.c` (`htmlEntityUTF8`,
`cvtAndAppend`, `latin1ToUTF8`), `labels.c:105-180`, `emit.c:285-305`,
`htmltable.c:1820-1850`; `src/common/graph-init.ts:60-100`,
`src/common/render-state.ts`, `src/common/agerr.ts`.

## Interface contracts

Input: T1 primitive; T2 `parse(Uint8Array)`.
Output: `htmlEntityUTF8(s: string, g: Graph): string`,
`latin1ToUTF8(s: string): string`.

## Observability

The two C warnings, through `agwarningf`, once per graph per render.

## Rollback

Reversible.

## Acceptance criteria

- Given each probe in step 4 as bytes, when rendered `-Tplain`, then the node
  width and stderr equal the carried oracle's.
- Given `charset=latin1` and a naked `0xB0`, then the label measures as
  `C2 B0` (2 widths) and no warning prints.
- Given any well-formed string input, then output equals the base's (stop 4;
  all existing tests unchanged).
- Given `1472` as bytes, `-Tdot`, then the three node widths equal native's
  (1.5805, 2.1319, 0.8356 at 16.1.0; re-read from the carried oracle).
- Given gates 1-4, then green.
