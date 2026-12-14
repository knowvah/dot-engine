<!-- SPDX-License-Identifier: EPL-2.0 -->

# Decisions: issue #330

## Ruled by the maintainer

The op stream stops at the byte count, sets the parse error and drops the later ops, as C does.
The cut string ends at the last whole character. The difference goes in
`docs/known-divergences.md`. (Issue #330, third comment.)

## Auto-confirmed (unattended)

No person confirmed these; each names what was rejected and the evidence.

### AD-1: Drop the partial character, on byte input too

- **Context:** the ruling gives a reason: a JS string cannot hold raw bytes. Since #207
  (ADR-0005) it can: one escape, U+DC00 + byte, per invalid byte. A later comment on the issue
  says so, and does not change the ruling.
- **Decision:** follow the ruling as written, for string input and for `parse(Uint8Array)` alike.
- **Why:** the ruling names the outcome, not only the reason. ADR-0005 also promises that
  escapes come only from byte input, so escapes here would put unpaired surrogates in the
  strings `getDrawOps` gives to callers who passed a normal string.
- **Rejected:** escapes for the kept bytes. They would equal native's bytes, and need a new
  ruling. The change would be small: `copyCounted` knows the bytes. T3 says this on the issue.
- An escape that is already in the input is one whole byte. It is counted and kept, as today.

### AD-2: Port the `escaping` flag (#361) here

- **Context:** #361 is open and not `queue:ready`. It is the same loop, lines 132-145.
- **Decision:** port it in this mission. The queue rules say that a defect in the function a
  mission ports is part of the mission.
- **Evidence:** `T 1 2 0 5 2 -\\\\ c 7 -#ff0000` is two ops in libxdot and one on the base, which
  counts the third backslash as a character. Nine of the 58 cases fail on the base only for this
  or for the inner count.
- **What it does not finish:** upstream's own test runs `neato -n1 -Tsvg` and reads the drawn
  text. The port does not draw `_background` text ops until #360. The parse is pinned by
  libxdot's output and by `-Tjson` (`probes/stored-slash.gv`). #361 gets a comment that says so.
- **Rejected:** rewriting the loop and leaving a known-wrong guard in it.

### AD-3: A cut gradient string passes its partial bytes on as a number

- **Context:** C keeps the partial bytes, so a stop's inner count can take them. Case by case,
  libxdot gives one op for `c 17 -[0 0 1 1 1 0 1 -ÿ` and `c 18 -[0 0 1 1 1 0 2 -中`, and NULL for
  `c 17 -[0 0 1 1 1 0 2 -ÿ`.
- **Decision:** `parseString` also returns `cut`, how many bytes of a partial character C kept.
  `parseColorOp` passes it to `parseXDotColorAt` as `tail`: bytes that C's string has after the
  end of the JS string. Only a stop's `parseString` uses it: running out of input is NULL only
  when more than `tail` bytes are still owed.
- **Why a number is enough:** the bytes are never `-`, `\`, a digit, white space or an op
  letter, so every other scan stops at them as it stops at the end of the string.
- **Rejected:** ignoring it (the ruling says that op counts and flags equal native; the fuzz
  finds such lines); private markers in the string (they would have to be taken out again at
  every store).

### AD-4: The parser resumes at the cut character itself

After a cut, C's next byte is a continuation byte. The port has no index for it, so `pos` is the
index of the character that was cut. Every reader rejects that character as it would reject the
byte: it is not ASCII, so it is no white space, digit, sign or op letter.

### AD-5: Commit type `fix`, document as A16

`fix(xdot): stop a string at its byte count inside a character`. `getDrawOps` can return fewer
ops for malformed xdot. No signature changes.

## Planning evidence

Prototype on `5aa19a55` against the carried 16.1.3 build, 2026-12-13:

| Check | Base | Prototype |
|---|---|---|
| `compare-strings.mjs cases` (58 lines) | 23 pass | 58 pass; 27 with a partial character dropped |
| `compare-strings.mjs fuzz 20000` | 17031 pass | 20000 pass; 2735 with a partial character dropped |
| `compare-probes.mjs` (12 graphs; svg, xdot, json) | 9/36 | 36/36 |
| `src/xdot` unit tests | green | green, none changed |
| bytediff base to head: `targeted-ids.txt`, 5 draw-replay goldens, `xdot_span.dot`, `xdot_slash_span.dot` | | 0 diffs |
| Size | 433 lines | 435 lines, before comments |

**A consequence of the ruling:** a warning that names the cut string changes with it.
`S 5 -bold中` is the style `bold\xE4` natively, with `unsupported style` on stderr. The port reads
`bold` and prints nothing (`probes/cut-style.gv`). Drawing cannot differ for it: the ops after a
cut are lost, so nothing in that stream uses the style. A16 says this.

**No existing input is known to reach the change.** A writer always prints a count that covers
whole characters.

## Code and documents that disagree

- `.agent-notes/issue-202.md` says native segfaults on a `T` op in `_background`. 16.1.3 does
  not; `probes/cut-text.gv` shows it. T3 marks it superseded.
- The comments in `parse.ts` cite `xdot.c:117` and `:132-135`, 16.1.2 lines. T1 updates them.
- ADR-0005 says that the cut "stays with #330". T2 updates it.

## Operational readiness

- **Observability:** N/A, no new observable operation.
- **Rollback:** Reversible: revert the commit; no data or API change.
- **Scale:** one pass over the string, as before.
- **Failure mode:** an xdot stream that loses ops it should keep. Detected by the fuzz against
  libxdot, gate 5, and the maintainer's full bytediff.
- **Compatibility:** only xdot text with a wrong count, or with adjacent escaped backslashes,
  parses differently.
