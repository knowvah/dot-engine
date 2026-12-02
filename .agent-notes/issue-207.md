# issue #207: byte-faithful input (ADR-0005)

## Observation: `JSON.stringify` spells an unpaired surrogate as six characters
- **Context**: gate 5 after switching the corpus workers to byte input;
  `graphs-b56` json lost two `label` lines that had equalled native.
- **Finding**: `JSON.stringify('\uDC80')` is `"\udc80"` (well-formed
  JSON.stringify, ES2019), so an escaped input byte never reached `encodeBytes`
  as a code unit. Any writer that goes through `JSON.stringify` needs the escape
  put back; `src/render/json-nonfinite.ts:restoreEscapedBytes` does it with one
  regex that also consumes `\\`, so the user's own `\\udc80` text is skipped.
- **Impact**: a new output path built on `JSON.stringify` (or on
  `encodeURIComponent`, which throws on an unpaired surrogate) must be checked
  with an escape in a value.
- **Confidence**: High

## Observation: U+FFFD normalization is not byte-neutral everywhere
- **Context**: checking the plan's claim that replacing an unpaired surrogate
  with U+FFFD leaves string input's bytes unchanged.
- **Finding**: it holds wherever the output goes through `TextEncoder`
  unchanged. It fails where code looked at the surrogate itself: the old
  `utf8Len` counted any high surrogate as half of a pair (4 bytes, and skipped
  the next unit), and `JSON.stringify` wrote `\udXXX`. In both places the new
  output is what native writes for the string's UTF-8 bytes. Found only by
  rendering such strings with the base and head bundles: no unit test, golden or
  smoke job held one then. Two tests in `src/index.test.ts` (tagged #343) pin
  both outputs now.
- **Impact**: "same bytes" claims about ill-formed strings need a
  base-against-head run over every format, json included. Open as #343.
- **Confidence**: High

## Observation: an entity can manufacture an escape
- **Context**: porting `htmlEntityUTF8` onto the byte model.
- **Finding**: `&#56448;` is 0xDC80. `String.fromCodePoint(0xDC80)` is exactly
  the escape of byte 0x80, so without a guard a string label could produce a raw
  byte (1 width) where it measured 3 before. `entityChar` passes the value
  through `toWellFormed`.
- **Impact**: every place that builds a string from a number (`fromCharCode`,
  `fromCodePoint`) on graph text can create an escape; normalize there unless
  the escape is the intent.
- **Confidence**: High

## Observation: line-aligned "lost line" counts give false positives on
repetitive documents
- **Context**: the gate 6 survey flagged `1489` json with 4 lost lines.
- **Finding**: a longest-common-subsequence alignment of native against base and
  against head can pair different copies of a repeated line (`"rank": "same",`).
  Counting by content (copies of each line text on each side) gave 0 lost and 83
  gained. `harness/survey.mjs` reports both.
- **Impact**: use the content count to decide; use the alignment count only to
  find where to look. json text is the worst case, since the port prints
  `JSON.stringify`'s layout and the walk compares values.
- **Confidence**: High

## Observation: `dot` reads every graph in a file; `parse` reads one
- **Context**: stderr of the quarantined reach ids (`1308_1`, `1474`, `1489`,
  `1494`, `1676`).
- **Finding**: native's extra stderr lines on those rows (`syntax error in line
  1 near '}'`, later `badly delimited number` warnings, 100 lines on `1494`)
  come from text after the first graph, or from graphs native reaches after an
  error. The port stops at the first graph, or at the first syntax error.
- **Impact**: stderr of a multi-graph or malformed file is not comparable line
  for line; compare the lines up to the first graph's end.
- **Confidence**: Medium (read from the messages and the inputs, not traced in
  C)

## Observation: a regex over stderr can stall a harness
- **Context**: `survey.mjs` stripped file paths with `/ of \S+ splits into/`;
  the run stopped at `1474` with one core busy.
- **Finding**: `1474`'s stderr holds very long lines; an unanchored `\S+`
  followed by a literal backtracks quadratically on them.
- **Impact**: in harness scripts match fixed prefixes and suffixes with
  `startsWith`/`endsWith`/`lastIndexOf` on stderr and output lines.
- **Confidence**: High

## Observation: the WHATWG `latin1` label is windows-1252
- **Context**: turning bytes into one code unit each for `htmlEntity`.
- **Finding**: `new TextDecoder('latin1')` decodes 0x80-0x9F as windows-1252
  characters (U+20AC and so on), not as U+0080-U+009F.
  `test/corpus/dot-walk.ts:decodeDotBytes` uses it; both sides go through it, so
  the walk is symmetric, but it is not a byte-preserving decode.
- **Impact**: for one code unit per byte use `Buffer.toString('latin1')` in Node
  tooling or `String.fromCharCode` in `src/`.
- **Confidence**: High


## Observation: a cap timer can fire for a child that has already exited
- **Context**: the review of #207 found `1489` svg, dot and xdot recorded as
  `timeout` on base and head in `harness/survey-dot.json`, with output that
  equalled native; the worker alone finishes in under a second.
- **Finding**: `survey.mjs` compares large documents synchronously (an LCS over
  the lines of `1474` json) and holds the event loop longer than the 180 s cap.
  Node runs expired timers before it delivers a child's exit, so the cap timer
  of another lane's child fires although that child exited long before, and the
  `timedOut` flag is set for a finished run. Instrumented in the script: a run
  is a timeout only when the child reports `SIGKILL`; the other case is
  recorded as `lateTimers`. The re-run showed it on `1474` cmapx and `1489`
  svg (base and head), all with exit 0.
- **Impact**: a harness that sets a flag in a kill timer and does heavy
  synchronous work in the same process must decide "timed out" from the
  child's signal, not from the flag. `test/corpus/engine-walk.ts` uses the
  flag pattern; it was not changed or measured here.
- **Confidence**: High

## Observation: native fdp on `1472` gives more than one output
- **Context**: the gate 6 re-run recorded 25430 native bytes for `1472` fdp
  plain where the first run recorded 25462.
- **Finding**: the carried 16.1.2 oracle, one environment, 16 runs each, all
  exit 0: `-Kfdp -Tplain` gave two outputs (11 and 5 runs; 25430 and 25462
  bytes), `-Kfdp -Txdot` two (10 and 6). Pristine 16.1.2 gave 14 distinct
  `-Tplain` outputs in 16 runs. `neato`, `sfdp` and `dot` gave one output in the
  runs made (two each). The function is not isolated; nothing was instrumented.
- **Impact**: a `1472` fdp row is compared with whichever output its native run
  gave, so its counts can move between runs with no port change. Related: #316
  (native fdp crash on `2239`, also nondeterministic). A comment for #316 was
  written but not posted (the session was denied `gh issue comment`).
- **Confidence**: High for the counts; no mechanism

## Observation: C's `latin1ToUTF8` writes a raw DEL as two bytes
- **Context**: the review of #207, reading `lib/common/utils.c:latin1ToUTF8`.
- **Finding**: the one-byte test is `v < 0x7F`, so under `charset=latin1` the
  byte `7F` is written `C1 BF` (not valid UTF-8), exactly as the reference
  `&#127;` is. The port keeps U+007F for both, on string and byte input.
- **Impact**: same residual case as #339 (a fix changes string input). Named in
  ADR-0005 and `docs/known-divergences.md`, pinned in
  `src/common/html-entities.bytes.test.ts`. #339 itself does not mention the
  raw byte yet (comment not posted, same denial).
- **Confidence**: High (read from the C; native bytes for `&#127;` were
  verified by the mission, the raw byte takes the same branch)
