# Decisions: issue #207

The maintainer's ruling on #207 (2026-11-16) fixes the direction: port C's
byte behaviour; `parse` gains a `Uint8Array` input decoded without losing
invalid bytes; port the byte scan in `htmlEntityUTF8` with both warnings;
measure one width per raw byte; write an ADR; do not change string input.
The decisions below are the choices the ruling leaves open.

The ruling's comment says the issue was held out of the unattended queue.
The maintainer re-added `queue:ready` 2 min 25 s after that comment
(timeline: unlabeled 23:16:06, labeled 23:18:31) and added scope on
2026-11-19 without removing it. Planning reads that as release to the queue.

## Auto-confirmed (unattended)

### AD-1

**Representation: one lone surrogate per invalid byte (surrogate escape).**
Each input byte that is not part of a well-formed UTF-8 sequence (WHATWG
rules: no overlong form, no encoded surrogate, nothing above U+10FFFF) becomes
U+DC00 + byte, so U+DC80-U+DCFF. Well-formed sequences decode to their
characters. The mapping is lossless: `encodeBytes(decodeBytes(b))` equals `b`
for every `b`. Every byte-faithful port function is "encode to bytes, run C's
algorithm on bytes, decode back". The decoder's choice of what is valid then
does not matter to those functions; it matters only to code that looks at
characters (the grammar takes every code unit ≥ 0x80 as a name character,
like `scan.l` `LETTER [\200-\377]`, so escapes are name characters).

- Rejected: every byte ≥ 0x80 as a Latin-1 code unit. Every character-aware
  path (fonts, colours, json, the expat lexer) would see mojibake, and string
  input would have no counterpart.
- Rejected: carry `Uint8Array` through the graph model. Every name and
  attribute type changes; far past one mission and the ruling.
- Evidence: Python's PEP 383 uses the same scheme for the same problem; the
  grammar class `[\x80-￿]` (`src/parser/dot.pegjs:241,263`) already
  accepts lone surrogates.

### AD-2

**String input does not change: `parse(string)` and the builder replace lone
surrogates with U+FFFD at the boundary.** Today `TextEncoder` measures and
writes a lone surrogate as `EF BF BD` (U+FFFD). After the replacement every
string input measures the same and, written as UTF-8, gives the same bytes as
on the base. A well-formed string has no lone surrogate, so it passes through
untouched. Only the returned JS string of an ill-formed input changes (a lone
surrogate becomes U+FFFD); its UTF-8 bytes do not. ES2022 has no
`String.prototype.toWellFormed`; write the loop.

- Rejected: no normalization. A string holding U+DC80-U+DCFF would measure 1
  byte instead of 3 and break the ruling's "must not change string input".
- Rejected: a per-graph input-mode flag read by measurement and output. It
  threads state into `estimate_text_width_1pt`, which takes no graph.

### AD-3

**API: `parse(src: string | Uint8Array)` plus one export,
`encodeBytes(text: string): Uint8Array`, from the root entry.** C's API is
bytes in, bytes out. Without the encoder a byte-input caller cannot write
native's bytes (a `TextEncoder` turns each escape into `EF BF BD`), and
`test/tools/bd-job.ts` can only call the bundle. `renderSvg`, `tryRenderSvg`
and `renderSvgAsync` stay string-only: the ruling names `parse`, and
`render(parse(bytes), format, opts)` covers every format. The `parse` guard
keeps throwing `ERR_INVALID_ARG_TYPE` for anything that is neither, and its
message names both types.

- Rejected: bytes on every entry point (past the ruling); no encoder (the
  done-when cannot be checked through the bundle).

### AD-4

**`latin1ToUTF8` is ported per code unit, and the three C call sites dispatch
on `GD_charset`.** C picks `latin1ToUTF8` or `htmlEntityUTF8` by charset at
`labels.c:make_label`, `emit.c:preprocessTooltip` and
`htmltable.c:make_html_label`'s plain-text fallback. The port runs
`htmlEntityUTF8` at all three today. In the port's `latin1ToUTF8` an escape
U+DCxx becomes U+00xx (C's byte → 2-byte UTF-8), entities decode as C's
`latin1ToUTF8` does, and every other character stays. For string input that
is the current behaviour exactly. For byte input it is C exactly, except a
well-formed multi-byte sequence in a `charset=latin1` graph, which C converts
byte by byte (mojibake) and the port keeps. None of the five `charset=latin1`
corpus inputs holds such a sequence (planning count, 0 each). ADR-0005 names
the residual case.

- Why the dispatch is needed: under the byte model, `htmlEntityUTF8` keeps a
  naked `0xB0` raw (1 width) where C's `latin1ToUTF8` writes `C2 B0` (2
  widths). Without the dispatch the `charset=latin1` rows would regress and
  print a warning native does not.
- Rejected: a byte-faithful `latin1ToUTF8` for every input (mojibakes string
  input: breaks AD-2); the mode flag (AD-2's reason).

### AD-5

**Entity values keep the documented divergence.** C writes `&#127;`,
`&#2047;`, surrogates and values above `0xFFFF` as invalid bytes
(known-divergences, "numeric character references"). Writing them as escapes
now would change string input, which AD-2 forbids. Both `htmlEntityUTF8` and
`latin1ToUTF8` keep writing the character. T5 files a `follow-up` noting the
byte model now makes them representable.

### AD-6

**Warning state: once per graph, reset per render.** C keeps
`static graph_t *lastg` and one `atomic_flag warned` shared by both warnings;
it clears the flag when `g` changes. The port keeps the last root graph and
the flag at module level, registered with `registerRenderState` (one render
= one process), and gives `docs/process-statics.md` its row.
`htmlEntityUTF8` gains C's `g` parameter; the warning names `agnameof(g)`.

### AD-7

**The harness switches to bytes; only 14 rows can move.** The six
`test/corpus/render-one*.ts` workers and `test/tools/bd-job.ts` read the file
as bytes, call `parse(bytes)`, and write `encodeBytes(output)`. For valid
UTF-8, `decodeBytes` returns what `new TextDecoder('utf-8', {fatal: true})`
returns, so those rows see the same string as today. Reach =
[harness/reach-ids.txt](harness/reach-ids.txt) (14 ids,
[harness/invalid-utf8-ids.mjs](harness/invalid-utf8-ids.mjs)). `bd-job.ts`
falls back to today's decoded string when a base bundle's `parse` rejects a
`Uint8Array` (`ERR_INVALID_ARG_TYPE`), and uses
`render(parse(bytes), 'svg', …)` for svg on byte input. Each walker decodes
port stdout with the same function it uses for oracle stdout.

### AD-8

**`src/xdot/parse.ts`: only `cpByteLen` changes** (an escape is one byte), so
xdot the port writes and reads back keeps its counts. `parseString`'s
cut-inside-a-character behaviour stays #330's. T5 comments on #330 naming
ADR-0005 as the byte convention it asked for.

### AD-9

**ADR-0005 is written with status Proposed.** The maintainer accepts it on
review. It names no oracle, so the queue rule "the newest accepted ADR names
the oracle" keeps reading ADR-0004.

## Irreversible changes

None. Every change is reversible by reverting the commit.
