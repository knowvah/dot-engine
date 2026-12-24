<!-- SPDX-License-Identifier: EPL-2.0 -->

# ADR-0005: Byte-faithful input for DOT that is not valid UTF-8

## Status

Proposed 2026-11-30 (issue #207; the maintainer's ruling of 2026-11-16 on that
issue, option 1; mission `plans/issue-207-byte-input/`, decisions AD-1 to AD-9
in its `decisions.md`). The maintainer accepts or amends it on review. It
names no oracle: ADR-0004 stays the newest accepted ADR and keeps naming it.

## Context

Graphviz reads bytes and writes bytes. The port's public API takes a JS string
(UTF-16), and a string cannot hold a byte that is not part of a well-formed
UTF-8 sequence. Until now a caller with such a file had to decode it some
other way (the corpus harness used Latin-1), and the port then saw a different
input from the one C saw:

- C's `htmlEntityUTF8` (`lib/common/utils.c`) copies a naked continuation byte
  0x80-0xBF through as one raw byte, and `estimate_text_width_1pt`
  (`lib/common/textspan_lut.c`) charges one width per byte. Decoded as Latin-1
  the byte is U+0080-U+00BF, which is two UTF-8 bytes and two widths. On corpus
  input `1472` three labels each gained one space width and `bb` grew by 5 pt.
- The same model decides the byte count in xdot `T` ops, the bytes of a label
  in every output format (a stray trail byte stays raw, a stray lead byte is
  converted as Latin-1), and two warnings: `Invalid %d-byte UTF8 found in
  input of graph %s - treated as Latin-1. Perhaps "-Gcharset=latin1" is
  needed?` and `UTF8 codes > 4 bytes are not currently supported (graph %s) -
  treated as Latin-1. Perhaps "-Gcharset=latin1" is needed?`.

At the string API, U+0080 that came from a stray byte cannot be told apart
from the valid sequence `C2 80`. The ruling on #207 therefore asks for a
byte-faithful input model, as an addition to the public API that does not
change string input.

## Decision

1. **One escape per invalid byte** (AD-1). A byte that is part of no
   well-formed UTF-8 sequence (WHATWG rules: no overlong form, no encoded
   surrogate, nothing above U+10FFFF) is carried in the port's strings as one
   unpaired low surrogate, U+DC00 + byte (U+DC80 to U+DCFF): the surrogate
   escape of Python's PEP 383. Well-formed sequences decode to their
   characters. The mapping is lossless: `encodeBytes(decodeBytes(b))` equals
   `b` for every `b`. A byte-order mark is kept, as C's scanner sees it.
   `src/common/byte-string.ts` holds `decodeBytes`, `encodeBytes`,
   `byteLength`, `toWellFormed`, `isEscapeCode` and `escapesAsLatin1` (and
   the constant `ESCAPE_BASE`), and it is the only file in `src/` that uses
   `TextEncoder` or `TextDecoder`. Every site that needs C's bytes (text
   width, xdot byte counts, `_agstrcanon`, the `%.80s` syntax-error excerpt,
   the json Latin-1 pass, the HTML lexer's byte counts) goes through it. A
   byte-faithful port function is "encode, run C's loop on the bytes, decode".
   The json writer keeps an escape as one code unit (`JSON.stringify` would
   spell it `\udcXX`), so `encodeBytes` writes the byte `stoj` writes.
2. **String input does not change** (AD-2). `parse(string)` and the builder
   replace every unpaired surrogate with U+FFFD. `TextEncoder` already wrote
   such a surrogate as `EF BF BD`, so layout and the UTF-8 bytes of dot, svg,
   plain and cmapx output are what they were. A well-formed string is
   untouched. Only `parse(Uint8Array)` creates escapes (2026-12-22: in the
   graph and in a render's output; two messages can hold one for string input
   too, see decision 8). Internal re-parses of the port's own output use
   `parseDecoded`, which takes its text as given.
   For a string that holds an unpaired surrogate, two outputs do change, and
   both now equal what native writes for the string's UTF-8 bytes (#343 asks
   the maintainer to confirm): the xdot `T` byte count after an unpaired
   high surrogate (the old count took it for half of a pair), and json,
   where `JSON.stringify` spelled the surrogate `\udXXX` and now writes
   U+FFFD.
3. **API** (AD-3). `parse(src: string | Uint8Array)`, and one new root export,
   `encodeBytes(text: string): Uint8Array`, to write the output of a render of
   a graph that came from bytes. `renderSvg`, `tryRenderSvg` and
   `renderSvgAsync` stay string-only: `render(parse(bytes), format, opts)`
   covers every format. `parse` still throws `ERR_INVALID_ARG_TYPE` for any
   other argument. The test is `instanceof Uint8Array`, so the array must be
   of the caller's own realm: one made in an iframe or a `vm` context is
   rejected like any other type, and the caller copies it first
   (`new Uint8Array(other)`). Error locations are offsets into the decoded
   string.
4. **`htmlEntityUTF8` scans bytes, as C does**, with both warnings, printed at
   most once per graph (C's `lastg` and `warned`, reset per render, AD-6).
5. **`latin1ToUTF8` is ported per code unit, with C's charset dispatch**
   (AD-4) at `make_label` and `preprocessTooltip`. In a `charset=latin1`
   graph an escape U+DCxx becomes U+00xx, which is C's byte to two-byte UTF-8
   conversion. The json writer does the same to every string it writes, as
   `stoj` does. C's third dispatch site, the plain-text fallback of a failed
   HTML label, is unreachable in C (`parseHTML` returns no label only with
   `rv == 3`, and `make_html_label` returns before the fallback); the port
   does not have it.
6. **The corpus harness reads bytes** (AD-7). The `render-one*` workers and
   `test/tools/bd-job.ts` call `parse` with the file's bytes and write
   `encodeBytes(output)`. For valid UTF-8, `decodeBytes` returns what strict
   UTF-8 decoding returns, so only the corpus inputs that are not valid UTF-8
   can change: 14 at the time of writing. `render-one.ts` (svg) and
   `bd-job.ts` keep `renderSvg(text)` for a file that is valid UTF-8, the
   path those rows always had, and use `render(parse(bytes), 'svg', …)` for
   the rest.
7. **U+DFFF is reserved as the html mark** (issue #385, ruled 2026-12-13;
   mission `plans/issue-404-scan-refstr-audit/`, AD-2). The port keeps
   cgraph's html flag as a leading U+DFFF on a name or value
   (`HTML_STRING_MARK`, `markHtml` in `src/common/html-string.ts`). It is never
   an input character and never an escape: string input and the builder pass
   through `toWellFormed`, which turns every unpaired surrogate into U+FFFD, and
   byte input makes only the escapes U+DC80 to U+DCFF of decision 1. A low
   surrogate pairs only with a high one before it, and the mark is always a
   string's first unit, so it never forms a pair with an escape or a character.
   Only the sites where C asks `aghtmlstr` read it, and no render output or
   message holds it. That holds for what `parse` and the builder put in the
   model; a direct write to the model bypasses `toWellFormed` and is outside
   the contract. The model itself still holds the mark: a name (`Node.name`)
   and an attribute map iterated raw carry it where U+0001 stood before
   (U+0001, the old mark, was a byte scan.l accepts, so `"\x01x"` was read as
   html).
8. **chkNum's warning names `yytext`, for every input** (issue #415, ruled
   2026-12-18, option A; mission `plans/issue-415-chknum-string-input/`). The
   NUMBER rule takes one LETTER *byte*, so when a number runs into a character
   that is not ASCII (`2é`), the number that `badly delimited number '…'`
   prints ends in that character's first byte (`32 C3`). The port writes that
   byte as its escape, for string input as for byte input, so `encodeBytes` of
   the message gives the bytes native prints for the string's UTF-8 form. The
   escape is in the message, never in the graph or in a render's output. One
   other message makes an escape from string input, and did before this
   decision: the `String starting:` excerpt of a string or HTML string that is
   not closed (`%.80s`, decision 1), when byte 80 falls inside a character. A
   U+FFFD in the string is a character like any other: its first byte is `EF`,
   even where a caller's own decode put it there for another byte.

## Residual cases

These stay different from C after this decision.

- **A well-formed multi-byte sequence in a `charset=latin1` byte input.** C
  converts it byte by byte (mojibake); the port keeps the character, because
  the same code serves string input, where the character is what the caller
  wrote. None of the five `charset=latin1` corpus inputs holds one.
- **Entity values whose C bytes are not valid UTF-8** (`&#127;`, `&#2047;`,
  surrogates, values above `0xFFFF`). They keep the divergence documented
  under "numeric character references" in `docs/known-divergences.md`
  (AD-5): writing them as escapes would change string input. The byte model
  now makes them representable; #339 records that. A surrogate value is
  U+FFFD in the port's string (the bytes `TextEncoder` always wrote for it),
  never an escape.
- **A raw DEL (`0x7F`) in a `charset=latin1` graph.** `latin1ToUTF8` writes
  one byte only for a value below `0x7F`, so C writes the byte `7F` as
  `C1 BF`, which is not valid UTF-8. The port keeps U+007F, one byte: the
  same case as `&#127;` above, for the same reason, on string and byte input
  alike (#339).
- **HTML-like labels that hold invalid bytes.** C's expat rejects them and the
  port's lexer rejects the escape the same way; what C does after the failure
  is outside this decision.
- **`sidesfn`'s display of a warning byte** (the SIDES paragraph of
  `docs/known-divergences.md`) is unchanged.
- **The cut inside a character in xdot `parseString`** is decided in #330: the
  partial character is dropped and no escape is made for its bytes, on string
  and byte input alike (A16 in `docs/known-divergences.md`). An escape that is
  already in the input is one byte, and is counted and kept.
- **Messages.** A warning or error that names input bytes (a graph name, a
  badly delimited number, the start of a string that is not closed) holds the
  escape. `agseterrf` hands the caller the string, which `encodeBytes` turns
  into native's bytes; the default sink is the console, which writes U+FFFD.
  Only that console text differs from C. Where flex's `yytext` ends inside a well-formed
  character (chkNum's warning), the message holds the escape of the
  character's first byte, as C holds that byte, for string and byte input
  alike (decision 8; #342, #415).
- **Found on the way, not part of this decision** (each changes string input
  too): `stoj`'s entity translation under `charset=latin1` (#340), and the
  scanner's byte-order-mark rule (#341). `decodeBytes` keeps a BOM, so a file
  that starts with one reaches the grammar as C's scanner sees it.

## Consequences

- A caller that has a file gives `parse` its bytes and gets graphviz's layout
  and, through `encodeBytes`, graphviz's output bytes. A caller that has a
  well-formed string sees no change (2026-12-22: except in the text of
  the two messages of decision 8).
- A string that holds an unpaired surrogate is read with U+FFFD in its place
  (decision 2). Its layout and its dot, svg, plain and cmapx bytes are what
  they were; its xdot `T` byte count after an unpaired high surrogate and its
  json output change (#343). Names that differed only in unpaired surrogates
  are now one name: `"\uD800"`, `"\uD801"` and `"\uFFFD"` name the same
  node, in DOT text and through the builder, and the graph model and
  `getLayout` return the name with U+FFFD.
- A string the library returns for byte input (an attribute value, a render's
  output, a `ParseError` message) can hold unpaired low surrogates. So can
  the two messages of decision 8, as `agseterrf` gets them, for any input. Such
  a string is not well-formed: `TextEncoder`, `Blob` and `Response` write U+FFFD
  for each, `JSON.stringify` spells each `\udcXX`, and `encodeURIComponent`
  throws. The README says to write it with `encodeBytes`.
- Accepted divergences that rested on "the representation layer cannot hold
  the byte" are re-measured, and each row that now equals native loses its
  entry: `1367` (svg), `share-Latin1` and `windows-Latin1` (json), and
  `graphs-b56` (plain, seven engines). `1472` is byte-equal to native on
  `-Tdot` and `-Txdot`, with native's stderr.
- New code that needs UTF-8 bytes of graph text must use
  `src/common/byte-string.ts`, never `TextEncoder` directly.
- Decision 7: an attribute map's `get` and `agNameOf` return a value's or a
  name's text; `getRaw`, iteration and `Node.name` hold the mark U+DFFF where
  they held U+0001. `Graph` is an opaque handle (the types guide), so a caller
  reads names and values through `readGraph`, whose views are unchanged; the
  builder's `getAttr` still reports U+0001. Internal code that reads `.name`
  or `getRaw` for text, rather than `agNameOf` or `get`, leaks the mark, and
  the svg writer's `gvXmlEscape` throws on it. (2026-12-22: the types guide no
  longer says "opaque", since #407 made the type of `Node.name` nameable; see
  the amendment to ADR-0007. A caller still reads through `readGraph`.)

## Rollback

Reversible. Revert the commit: `parse` narrows back to `string`, `encodeBytes`
leaves the root entry, and the harness decodes invalid files as Latin-1 again.
The API change is an addition, so no caller of the old API is affected either
way; there is no data to migrate. That holds until a release carries
`encodeBytes` and `parse(Uint8Array)`: after one, a revert removes API that
callers may use and is a breaking change (a major version).
