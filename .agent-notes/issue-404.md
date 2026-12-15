# issue-404 mission (cgraph scan.l, refstr.c): observations (2026-12-15)

## Observation: the port has three lexers, and each scan.l rule lives in all three
- **Context**: porting the BOM rule (#341) and chkNum's byte (#342).
- **Finding**: the Peggy grammar (`src/parser/dot.pegjs`) parses; `src/parser/number-scan.ts` re-lexes
  for chkNum's warnings; `src/parser/scan-token.ts` re-lexes for aagerror's `near '...'` token. A
  rule ported in one and not the others shows up as a wrong warning or a wrong error token. The
  shared predicates live in `src/parser/scan-chars.ts` (`isIgnoredBom`, `isLetter`, `isDigit`,
  `matchNumber`, `badlyDelimited`).
- **Impact**: port a scan.l change into all three, through `scan-chars.ts`.
- **Confidence**: High

## Observation: a Peggy literal in `_` changes every ParseError message
- **Context**: T1 wrote `IgnoredBom = "﻿" !...`; the reach bytediff found 1411,
  imagepath_test-base and share-b545's thrown message changed.
- **Finding**: Peggy lists every literal or class that failed at the furthest position in
  `ParseError.message` and `.expected` (public API). A rule tried at every whitespace position adds
  its literal to almost every syntax error. A semantic predicate (`&{ ... } .`) records nothing.
- **Impact**: a grammar rule that native has no message for goes in as a predicate.
- **Confidence**: High

## Observation: `AttrMap.get` is text, `getRaw` is the stored string
- **Context**: #385, AD-1.
- **Finding**: an html value is stored as U+DFFF + markup (`markHtml`). `AttrMap.get` returns the
  text (C's string, no flag); `getRaw` keeps the mark. Read `getRaw` (or `nodeAttrRaw`,
  `graphAttrInheritedRaw`) only where C calls `aghtmlstr` on the value or copies the refstr
  (agxset/agcopydict); everything else uses `get`. `agNameOf` returns text; a writer that needs the
  flag (`<...>` quoting) reads the raw name and calls `agstrcanon`.
- **Impact**: a new reader of an attribute that C passes to `aghtmlstr` must read raw, or html
  labels turn into text labels.
- **Confidence**: High

## Observation: native stops reading a line at a NUL byte
- **Context**: probes z01 (NUL in a quoted string), z02 (NUL between tokens).
- **Finding**: `lib/cgraph/io.c` reads with `fgets`-style line reads; a NUL ends what flex sees.
  The port keeps the bytes after it. Left for #337.
- **Impact**: a NUL in input is not a lexer question; do not port it into scan.l's rules.
- **Confidence**: High (read; observed on the carried 16.1.3 oracle)

## Observation: native json writes control bytes raw
- **Context**: html-name probes holding 0x01 under `-Tjson`.
- **Finding**: `plugin/core/gvrender_core_json.c:stoj` escapes only `" \ / \b \f \n \r \t`; 0x01
  goes out raw. The port's `JSON.stringify` writes `\u0001`. Equal once mapped
  (`plans/issue-404-scan-refstr-audit/harness/cmp01.mjs`). Noted on #340.
- **Impact**: a json byte comparison of input holding a control byte differs by that alone.
- **Confidence**: High

## Observation: sscanf %d on the oracle saturates, then truncates
- **Context**: code review of `#line N` handling (`line-directive.ts:scanInt`).
- **Finding**: on the carried 16.1.3 build (macOS libc) `%d` converts through intmax_t, clamping at
  INT64_MAX / INT64_MIN, and the int store keeps the low 32 bits: `#line 99999999999` is line
  1215752191, `4294967297` is 1, `2147483648` and `18446744073709551617` are ignored (≤ 0).
  Plain mod 2^32 is wrong for runs past int64 (`18446744073709551617` would read as 1).
- **Impact**: any port of a `sscanf("%d")` on input text needs the clamp-then-truncate model.
- **Confidence**: High (probed on the oracle, 10 values)

## Observation: codePointAt at a low surrogate returns the surrogate
- **Context**: cutting a number's trailing astral character to its first byte (`number-scan.ts`).
- **Finding**: `s.codePointAt(i)` gives the pair's code point only at the high half; at the low half
  it returns the low surrogate. To ask "is the last character a pair", test `codePointAt(len - 2)`.
- **Impact**: a pair test written at the last index silently treats every astral character as one
  unit.
- **Confidence**: High (a failing test showed it)

## Observation: test fakes with plain Map attrs break raw readers
- **Context**: `nodeAttr` now reads through `nodeAttrRaw` (`getRaw`).
- **Finding**: tests that fake a Node or Graph with `attrs: new Map()` behind `as unknown as` pass
  `tsc` but throw `getRaw is not a function` at run time (`shapes-fusion.test.ts`).
- **Impact**: fake attribute maps must be `new AttrMap()`.
- **Confidence**: High
