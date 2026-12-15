# Decisions: issue #404

## Auto-confirmed (unattended)

Planned by `/plan-mission --unattended next` on 2026-12-15 (base `0ef01f9b`).
Each decision took the planner's recommendation; the rejected options are kept
for audit. The maintainer's ruling on #385 (2026-12-13) is binding and is not
re-decided here.

| AD | Decision |
|---|---|
| AD-1 | Both files and all four children; the value and name readers are swept in this mission; NUL bytes are a follow-up |
| AD-2 | The mark is U+DFFF |
| AD-3 | Attribute maps return C's text from `get`; the `aghtmlstr` sites read `getRaw` |
| AD-4 | Names keep the mark as identity; `agNameOf` returns the text; text readers go through it |
| AD-5 | One BOM rule, shared by the three lexers |
| AD-6 | chkNum prints the trailing byte for byte input; string input waits for a ruling |
| AD-7 | `#line N "file"` sets the input file name, as `storeFileName` does |
| AD-8 | The builder maps the mark to U+0001 at `getAttr`, as the ruling pins |

## AD-1: scope

**Question.** #385's ruling warns that a mark that still leaks would make
`gvXmlEscape` throw. Must the readers be swept here, or later?

- **A. Change the mark only.** Rejected. Probe v01 (`color=<red> URL=<u>`) and
  h15 show the base already leaks the mark from every non-label attribute; with
  a surrogate mark the svg writer would throw on them. #385's "No output
  contains the mark" cannot hold.
- **B. Sweep the readers in the same mission (chosen),** before the mark
  changes (T2, T3, then T4), so every intermediate commit stays green.

NUL bytes (z01, z02): native's `dot` reads with `fgets` and takes `strlen`, so
the rest of a line after a NUL is lost (`lib/cgraph/io.c:ioread`; `agmemread`
stops at the first NUL). That is io.c, not these files: T5 files it.

## AD-2: the mark

The ruling asks for a mark no input can contain, an unpaired surrogate outside
ADR-0005's escapes (U+DC80 to U+DCFF).

- **A. A high surrogate (U+D800 to U+DBFF).** Rejected: the mark leads a value,
  and byte input can start an html value with an escape (`<\x80>`), so mark and
  escape would form a valid pair (U+10080): `for..of`, `byteLength` and `/u`
  regexes would read one character.
- **B. U+DC00 to U+DC7F.** Rejected: U+DC01 reads as "the escape of byte 0x01",
  which the ruling rejects in spirit; `ESCAPE_BASE + b` is how the code builds
  escapes.
- **C. U+DFFF (chosen).** A low surrogate pairs only with an unpaired high one
  before it, which no input holds (string input and the builder replace every
  unpaired surrogate with U+FFFD; byte input makes low escapes only), and the
  mark is always a value's first unit. `encodeBytes` would write it as
  `EF BF BD`, `gvXmlEscape` throws on it: a leak is loud.
- **Rejected: U+FFFF or another noncharacter.** Well-formed, so input can hold it.

ADR-0005 gets a paragraph naming U+DFFF as reserved (T4). `HTML_STRING_MARK`
stays the one definition; the grammar imports it.

## AD-3: attribute values

C's `agxget` returns the text. Only these C sites ask `aghtmlstr` (all of
`lib/` and `plugin/`, carried 16.1.3): `attr.c` (storage and copies),
`write.c:_agstrcanon` and `write_dict`, `utils.c:common_init_node` and
`common_init_edge` (label, xlabel, headlabel, taillabel), `input.c:do_graph_label`,
`fdpgen/layout.c:354` and `dotgen/dotsplines.c:804,812` (copying a value with its
flag). Every other reader sees text.

- **A. Edit each reader.** Rejected: 237 `attrs.get(` reads, 202 accessor calls,
  and nothing would find the one that was missed.
- **B. A flag beside the string.** Rejected by the ruling.
- **C. Strip the mark where output is written.** Rejected: a symptom fix;
  `width=<2>` and `shape=<box>` would still be lost in layout (v01).
- **D. `AttrMap` (chosen).** `class AttrMap extends Map<string, string>` in
  `src/model/attr-map.ts`: `get(k)` returns `textOf(raw)`, `getRaw(k)` returns
  the stored string, iteration and `entries()` are raw (writers and copies keep
  the flag, as `attr.c` copies refstrs). `Node.attrs`, `Edge.attrs`,
  `Graph.attrs`, `nodeDefaults`, `edgeDefaults`, every defaults snapshot and
  `EMPTY_ATTRS` are typed `AttrMap`, so `tsc` lists every `new Map()` that must
  become `new AttrMap()`. The port sites that today call `isHtmlValue` on a
  value they read (the list in T2) move to `getRaw`; they are the C sites
  above. The mark stays in the stored string, so the ruling holds.

`get` costs one `charCodeAt(0)` compare; T5 times it (Readiness).

## AD-4: names

`Node.name`, `Graph.name` and `Edge.name` keep the mark: #321 made `IdMap`,
`EdgeIndex` and `nodes`/`subgraphs` compare names with it, as C compares
interned strings, and `<n>`, `"n"` and `n` must stay two nodes (h14).

- **A. Store the text and add a key.** Rejected: about 100 sites key maps or
  compare by `.name` (`ccomps`, `circular`, `rank`, `pack-components` ...); with
  text names `<n>` and `n` would merge silently, and nothing would find them.
- **B. Keep the mark, read text through `agNameOf` (chosen).** `agNameOf` and
  `agNamesOf` (`src/model/cgraph-ops.ts`) return the text, as `agnameof` does.
  T3 classifies every `.name` read of a node, edge or graph: identity (keys,
  equality between two objects' names) stays raw; text (output, messages,
  labels, `\N \G \T \H \E`, prefix tests such as `cluster` and `%`) goes through
  `agNameOf`. The writers keep asking `isHtmlValue(name)`, as `write.c` asks
  `aghtmlstr`.

## AD-5: the BOM

scan.l skips `EF BB BF` only when the BOM rule's 3-byte match is not beaten by
NAME's longer one: a LETTER or DIGIT after it makes a name (b03, b07, b08).

- The PEG grammar's `_` gains `"﻿" !NameContinue` (b01, b02, b04, b06).
- `number-scan.ts` lexes the same way, so a BOM after a number (b05: native
  `2\xEF` warns, then the BOM is skipped) gives the warning and no token.
- `scan-token.ts` already skips it (`lexAtom`); the three share one predicate.
- Inside a quoted or html string the BOM is text (b10).

## AD-6: chkNum's byte (#342)

The NUMBER rule takes one LETTER byte; chkNum prints `yytext` with that byte.

- **A. Print the lead byte for every input.** Rejected for now: for string input
  the message would hold an escape (an unpaired surrogate), which ADR-0005's
  decision 2 and #342 itself say #207's ruling excluded.
- **B. Byte input only (chosen).** `parseDecoded` learns whether its text came
  from bytes; for byte input `numberAmbiguityMessage` prints the first byte of
  the trailing character (an ASCII letter as is, a lead byte as its escape, an
  escape as itself). String input keeps the whole character. T5 opens a
  `needs-ruling` issue for string input, naming n01, n04 and n05.

## AD-7: the input file name

`ppDirective` stores the file of `#line N "file"` (`storeFileName`), and it
persists to later directives without one (l18). chkNum prints `of <file>`,
aagerror prefixes `<file>: `. Without a directive the port keeps `input` and no
prefix, as `agmemread` does; the harness rewrites native's `<stdin>` to match.
chkNum's line must follow `ppDirective` too (l12, l16: line 2 printed for 4).
One line model serves `scan-token.ts` and `number-scan.ts`.

## AD-8: the builder

From the ruling: `getAttr` returns `U+0001 + content` for an html value
(`src/api/errors.test.ts` pins it), so the builder maps a leading
`HTML_STRING_MARK` to U+0001 on the way out. `setHtmlAttr` stores the mark;
`setAttr` stores `toWellFormed(v)`, which cannot hold U+DFFF, so
`setAttr(k, getAttr(k))` gives plain text: say so in
`docs-site/guide/build-a-graph.md` and the builder's doc comment.

## Blast radius

- **Data model:** the html mark in stored names and values changes from U+0001
  to U+DFFF; the attribute maps become `AttrMap`. No stored or serialized
  format: no output holds the mark.
- **API contracts:** no signature changes. `Node.attrs` and its kin are typed
  `AttrMap` (a `Map` subclass, so readers' code compiles); `attrs.get(k)` returns
  the text of an html value where it returned the mark and the text. A raw
  `node.name` holds U+DFFF where it held U+0001. `getAttr`, `readGraph`'s views
  and every render output are unchanged except where they now equal native.
  A string with U+0001 is plain text everywhere.
- **Service dependencies:** none.
- **Files:** `src/parser/{dot.pegjs,number-scan.ts,scan-token.ts,lex-diagnostics.ts,index.ts}`,
  `src/common/html-string.ts`, `src/model/{attr-map.ts (new),node.ts,edge.ts,graph.ts,lazy-attrs.ts,cgraph-ops.ts}`,
  the value readers of T2 and the name readers of T3 (push-forward),
  `src/api/builder.ts`, `docs/adr/0005-byte-faithful-input.md`,
  `docs-site/guide/build-a-graph.md`, tests.
- **Documentation vs code:** `dot.pegjs` says keywords are case-insensitive "per
  keywords"; they are, but through flex's `--case-insensitive`
  (`lib/cgraph/CMakeLists.txt:6`), which also covers the BOM rule. T1 fixes the
  comment. `html-string.ts` says the mark is not out of band; T4 rewrites it.

## Readiness

- **Observability:** N/A, a library with no runtime telemetry.
- **Rollback:** reversible: revert the squashed commit. No data to migrate; the
  mark is never written out.
- **Scalability:** `AttrMap.get` adds one compare per read. T5 times
  `parse` + `render(svg)` of `2108` and `1718` on both bundles; journal it, stop
  if the head is more than 5% slower on either.
- **On-call:** N/A.
- **Backwards compatibility:** a caller that read the raw U+0001 mark from
  `attrs` or `name` sees U+DFFF or text: note it in the commit body; the
  maintainer writes the release note.
