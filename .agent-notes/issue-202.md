# issue-202 mission — observations (2026-11-30)

## Observation: libxdot linked from a tiny C program is a parse oracle `dot` cannot be
- **Context**: #202 needed native's result for hand-written xdot strings, text ops included.
- **Finding**: `dot` reaches the xdot parser with user text only through `_background` (the
  renderer overwrites input `_draw_` attributes), and native 16.1.2 segfaulted on a `T` op there
  (next observation; 16.1.3 does not, see #330 and #360). A 25-line C program that links the
  carried build's `build/lib/xdot/libxdot.dylib` and prints `parseXDot` + `sprintXDot` per
  stdin line gives the parse result directly. It is
  `plans/issue-202-xdot-parsestring/harness/xdot-native.c`, built by `build-xdot-native.sh`
  into a `mktemp` directory (the graphviz tree stays read-only);
  `xdot-port.ts` prints the same line from the port, and `compare-parse.sh` pairs them.
- **Impact**: any `lib/xdot/xdot.c` question (the mid-character count of #330, `printString` of
  #331) can be answered with one more line in `harness/cases.txt`. The same pattern works for
  other small libraries the build leaves as a dylib.
- **Confidence**: High

## Observation: the compare script is tab-separated, so a case line must not hold a tab
- **Context**: adding a `c \t7 -#ff0000` case for strtol's leading white space.
- **Finding**: `compare-parse.sh` joins input, native and port with `paste -d '\t'` and splits
  with `awk -F '\t'`; a tab inside the case shifts the fields and reports a false DIFF. `\v`
  and `\f` travel through a line unharmed and are the same `isspace` branch.
- **Impact**: a DIFF whose printed input is cut short is the harness, not the parser.
- **Confidence**: High

## Observation: native segfaults on a text op in `_background` (superseded)
- **Superseded 2026-12-13 (#330)**: graphviz 16.1.3 does not crash here, so a `T` op in a
  `_background` probe has a native output. The probe
  `plans/issue-330-xdot-cut-in-character/harness/probes/cut-text.gv` renders with exit 0 in svg,
  xdot and json. The text below is about 16.1.2.
- **Context**: probing text and align rows through `dot`.
- **Finding**: `digraph G { _background="F 14 5 -Times c 7 -#000000 T 10 10 0 20 1 -a"; a }`
  exits 139 with no output on the carried and the pristine 16.1.2 builds, for `-Tsvg`, `-Txdot`
  and `-Tjson` (planning's lldb: `emit_graph`, address 0, `emit_background` inlined). The port
  renders the graph, exit 0, and draws no background text. Checklist line on #319.
- **Impact**: `_background` probes can carry `c`, `C`, `P`, `F` and the like, never `T`. A
  background text row has no native output to equal.
- **Confidence**: High (the crash); Medium on the frame (taken from planning, not re-derived)

## Observation: `c`/`C` ops validate the string as a colour, so they cannot probe string bytes
- **Context**: probing a byte count that ends inside a multi-byte character.
- **Finding**: `parseOp`'s `c` and `C` arms pass the string to `parseXDotColor`, which rejects
  anything not starting with `#`, `/`, `[`, `(` or an alphanumeric: `c 1 -ÿ` is NULL in native
  and in the port for that reason, not because of the string read. `T` and `F` take any string.
- **Impact**: use a `T` or `F` op (libxdot harness) when the string content is what is tested.
- **Confidence**: High

## Observation: strtol's saturation is visible through the int cast
- **Context**: porting `xdot.c:parseInt`, `(int)strtol(s, &endp, 10)`.
- **Finding**: on LP64, a value past long range saturates to `LONG_MAX`, whose low 32 bits are
  −1, or `LONG_MIN`, whose low 32 bits are 0. So a string count of `2^64 + 7` is −1 (rejected),
  not 7, and an align of `-99999999999999999999` is 0 (centre), not negative. `2^32 + 7` is 7
  and `-2147483649` is `INT_MAX`. The pattern in the port is `BigInt`, clamp, `BigInt.asIntN(32)`
  (`parseUInt_` is the `strtoul` twin, which negates modulo 2^64 instead of clamping below),
  after a digit count that saturates a run too long for the type (next observation).
- **Impact**: any other `(int)strtol` or `atoi` port that uses JS `parseInt` differs past int
  range in the same way; check with a `2^32 + n` and a `2^64 + n` input.
- **Confidence**: High

## Observation: `BigInt(<decimal string>)` costs more than linear time
- **Context**: the code review of #202 measured `parseInt_` on a digit run the input chooses.
- **Finding**: on this machine's node, `BigInt("9".repeat(n))` took 4 ms at n = 100,000, 61 ms at
  1,000,000 and 342 ms at 4,000,000; JS `parseInt` and C's `strtol` are linear. A decimal run
  with more digits than the C type's maximum has (19 for `long`, 20 for `unsigned long`, leading
  zeros aside) saturates whatever its digits are, so counting the digits first gives the same
  result without the conversion (`XdotParser.magnitude`; 4,000,000 digits then take 7.5 ms).
- **Impact**: any other port of `strtol`/`strtoul`/`atoi` that reaches for `BigInt` on input
  text should bound the run the same way.
- **Confidence**: High (measured; libxdot agrees on 40-digit and 1,000,000-digit runs)

## Observation: native never reads past a NUL byte on a line of a DOT file
- **Context**: the review's note that `parseString` skips an embedded U+0000 as data.
- **Finding**: `lib/cgraph/io.c:iofread` is `fgets` followed by `strlen`, so the bytes of a line
  after a NUL never reach the scanner. `digraph G { a [label="x\0y"] }` (one NUL byte) is
  `syntax error in line 1 scanning a quoted string` natively; the port renders it with the NUL
  in the label. With `_background="c 7 \0-#ff0000 …"` the port now draws the background (the
  base warned), and native gives the same syntax error. The memory reader (`memiofread`) was
  not probed. No issue is filed for this: creating one was refused in the review session.
- **Impact**: a ported function that treats end of string as C's `'\0'` cannot differ from
  native on a NUL coming from a file, because native has no such string; the difference is in
  the reader. Probe with `printf` and a real NUL byte, not with an escape in a JS string.
- **Confidence**: High on the two probes; Medium on `iofread` as the cause (read, not traced)
