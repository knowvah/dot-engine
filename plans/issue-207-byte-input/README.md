# Mission: issue #207: byte-faithful input for stray UTF-8 bytes

## Objective

Port C's byte behaviour for input that is not valid UTF-8, as the maintainer
ruled on #207 (option 1, 2026-11-16): `parse` accepts a `Uint8Array`, decoded
without losing invalid bytes; `htmlEntityUTF8` scans bytes as C does, with
both warnings; text is measured and written one width/byte per raw byte.
String input must not change. The ruling asks for an ADR (ADR-0005, T2).
Type `fix`.

**What planning found (base `d177f246`).**

- **Mechanism (diagnosed on #207, 16.1.1, re-read on 16.1.2).** C copies a
  naked continuation byte 0x80-0xBF through as one raw byte
  (`lib/common/utils.c:htmlEntityUTF8`, `if (c < 0xC0) uc = 0;`) and
  `estimate_text_width_1pt` charges one width per byte. The port's harness
  decodes invalid files as Latin-1, so the byte becomes U+0080-U+00BF and
  `utf8Bytes` (`src/common/textmeasure.ts:139`) re-encodes it as two bytes.
  On `1472` each of three labels gains one space width (0.0671 in) and `bb`
  grows by 5 pt.
- **The same byte model covers four more symptoms (#207, 2026-11-19).** The
  xdot `T` byte count (C 12, port 13 on `\x80pg/jpe/jpeg`); label bytes in
  xdot and svg (stray trail byte raw, stray lead byte converted to UTF-8);
  the `Invalid %d-byte UTF8 … treated as Latin-1` warning, once per graph;
  and the `UTF8 codes > 4 bytes` warning. With a scratch width fix the #265
  investigation got `1472` byte-equal to native on `-Tdot`.
- **Reach is 14 corpus inputs.** Only files that are not valid UTF-8 can
  change: for valid UTF-8 the new decoder returns what strict UTF-8 decoding
  returns today ([AD-7](decisions.md#ad-7)). Planning counted them:
  [harness/reach-ids.txt](harness/reach-ids.txt). The five with
  `charset=latin1` (`*-Latin1` with charset, `graphs-b34/b56/b60`) hold no
  valid multi-byte sequence, so [AD-4](decisions.md#ad-4)'s per-code-unit
  `latin1ToUTF8` is exact for them.
- **Every `TextEncoder` site re-encodes an escaped byte as `EF BF BD`.** There
  are eight, plus `utf8Len` and `cpByteLen`. One shared primitive replaces
  them all ([AD-1](decisions.md#ad-1), T1).
- **Accepted divergences this retires.** `docs/known-divergences.md` accepts
  `1367` (raw `0x80` in a `<title>`) as "a constraint below the code — the
  representation layer". The ruling removes that constraint. Two `-Tjson`
  entries (`share-Latin1`, `windows-Latin1`) and seven `graphs-b56` `plain`
  entries rest on the same reason. Each row that now equals native loses its
  entry (T5); each that does not keeps it, with the reason re-checked.

Done means: [the issue's done-when](#done-when) holds, T1-T5's acceptance
criteria hold, ADR-0005 is written (status Proposed), and the gates pass.

### Done when

`1472` on `-Kdot -Tdot` and `-Kdot -Txdot`, input given to `parse` as bytes
and output written with `encodeBytes`, is byte-equal to the carried oracle's
stdout; and its stderr carries native's two warnings with native's text
(`no value for width of non-ASCII character 128`, `Invalid 2-byte UTF8 found
in input of graph G - treated as Latin-1. Perhaps "-Gcharset=latin1" is
needed?`). If a byte still differs after T3, diagnose it: one that is not
this byte model is a follow-up (queue rules), not a halt. The mincross order
on ranks 0.25 and 1.25 that #207 named was gone on `-Tdot` at #265's head; if
it is back, it is a follow-up.

**Out of scope:**

- Entity values whose C bytes are invalid UTF-8 (`&#127;`, `&#2047;`,
  surrogates, above `0xFFFF`): they keep the documented divergence
  ([AD-5](decisions.md#ad-5)). File one `follow-up` issue noting that the
  byte model now makes them representable.
- `parseString`'s cut-inside-a-character semantics (#330). T1 only makes
  `cpByteLen` count an escape as one byte. Comment on #330 naming ADR-0005.
- Byte input on `renderSvg`, `tryRenderSvg`, `renderSvgAsync`: the ruling
  names `parse` ([AD-3](decisions.md#ad-3)).
- HTML-like labels holding invalid bytes (C's expat rejects them). A survey
  row that diverges there is a follow-up.
- `sidesfn`'s Latin-1 display of warning bytes (known-divergences, SIDES
  paragraph).

## Startup (every session and after every compaction)

1. Read `~/.claude/docs/reference/autonomous-execution.md` in full.
2. Follow the queue rules injected into the session. Where they disagree with
   this brief, they win.
3. Read this README, [decisions.md](decisions.md),
   [decision-journal.md](decision-journal.md), then the current batch's
   overview. Check finished work with `git log --oneline d177f246..`.

## Branch and commits

- Branch `chore/issue-queue`, checked out in the queue worktree. Create no
  branch, and never merge `main` into it.
- **Base sha:** `d177f2466d7b6c1b4e58eee1893c541974185550`. If the tip moved,
  use the tip at execution start and journal it.
- Per-task commits while working: first `docs(mission): add issue-207 brief`
  (this directory), then `refactor(T1): …`, `feat(T2): …`, `fix(T3): …`,
  `test(T4): …`, then T5's journal commit. Commit with
  `git -c commit.gpgsign=false commit -F <msgfile>`.
- **Finish (T5):** `git tag issue-207/pre-squash`, `git reset --soft <base>`,
  then one commit:

  ```
  fix(common): read invalid utf-8 input bytes as c does

  <three to five lines: C keeps a naked continuation byte raw, converts a
  stray lead byte as Latin-1 with a once-per-graph warning, and measures and
  writes one byte per raw byte. parse now takes a Uint8Array, decoded with
  one surrogate escape per invalid byte, and every byte site encodes the
  escape back; string input is unchanged. ADR-0005>

  Refs: #207
  ```

  Lines ≤ 80, subject ≤ 72, lowercase, no period, no attribution. Never push,
  rebase, sign, open a PR, or use `git stash`.

## Quality gates (in order; record each in the journal)

| # | Gate | Command | Pass |
|---|---|---|---|
| 1 | Types | `npm run typecheck` | exit 0 |
| 2 | Unit | `npm test` | exit 0 |
| 3 | Goldens | `bash test/golden/gates.sh` | 5/5 PASS |
| 4 | Corpus + docs | `npx vitest run test/corpus test/docs` | exit 0 |
| 5 | Smoke bytediff | [T5](batch-3/T5-verify-squash.md#gate-5) | queue rule 5 |
| 6 | Targeted survey | [T5](batch-3/T5-verify-squash.md#gate-6) | every reach row toward native, none away |

Gates 1-4 run after every task. Planning baseline (`d177f246`): typecheck
exit 0; `npm test` 627 files, 16010 tests passed.

Oracle (ADR-0004 + ADR-0003): `~/git/sseely/graphviz-carried-1612/build/cmd/dot/dot`,
`GVBINDIR=/tmp/ghl1612-carried` (dot) or `/tmp/ghl1612-carried-all` (other
engines), from `test/corpus/oracle-paths.mjs`. Before any native run check
`ls <dir>/config8`; if it is missing, run `GVBINDIR=<dir> <dot> -c`. Check
`uptime` before gates 5 and 6; above 12, wait. Load was about 9-20 at planning.

## Batches

| Batch | Tasks | Status |
|---|---|---|
| [1](batch-1/overview.md) | T1 byte-string primitive; T2 `parse(Uint8Array)`, `encodeBytes`, ADR-0005 | [x] |
| [2](batch-2/overview.md) | T3 `htmlEntityUTF8` byte scan, `latin1ToUTF8`, charset dispatch; T4 harness reads bytes | [x] |
| [3](batch-3/overview.md) | T5 verify, retire accepted entries, journal, squash | [x] |

All tasks run in order (each needs the one before); one executor, no
subagents needed.

## Files

| File | Action | Task |
|---|---|---|
| `src/common/byte-string.ts` (+ test) | Create | T1 |
| `src/common/textmeasure.ts` | Modify: `utf8Bytes` → primitive | T1 |
| `src/render/dot/xdot-ops.ts` | Modify: `utf8Len` counts an escape as 1 | T1 |
| `src/xdot/parse.ts` | Modify: `cpByteLen` only | T1 |
| `src/render/map.ts` | Modify: `agstrcanonText` encode and decode | T1 |
| `src/render/json.ts` | Modify: `latin1Reencode` | T1 |
| `src/common/htmltable-attr-warn.ts` | Modify: `sides` | T1 |
| `src/common/htmltable-lex-expat.ts` | Modify: `byteLength` | T1 |
| `src/parser/scan-token.ts` | Modify: `firstBytes` | T1 |
| `src/parser/index.ts` | Modify: `parse(string \| Uint8Array)` | T2 |
| `src/api/builder.ts` | Modify: normalize lone surrogates at the boundary | T2 |
| `src/index.ts` | Modify: export `encodeBytes` | T2 |
| `README.md`, `docs/adr/0005-byte-faithful-input.md` | Modify / Create | T2 |
| `src/common/html-entities.ts` | Modify: byte-scan `htmlEntityUTF8(s, g)`, add `latin1ToUTF8` | T3 |
| `src/common/make-label.ts`, `src/common/subst.ts`, `src/gvc/anchor.ts`, `src/common/poly-gencode.ts`, `src/common/htmltable-label.ts` | Modify: charset dispatch, pass the graph | T3 |
| `docs/process-statics.md`, `test/corpus/failure-sites.json` | Modify if the fitness tests need it | T3 |
| `test/corpus/render-one*.ts` (6), `test/tools/bd-job.ts`, walkers' port-stdout decode | Modify | T4 |
| `docs/known-divergences.md`, `test/corpus/accepted-divergences*.json` | Modify | T5 |

Tests sit beside each source file (`*.test.ts`, vitest). No new package, no
env var, no data migration.

## Stop conditions

Stop (halt, with the reason in the final line) when:

1. A file outside the write-set above must change, other than a test file or
   a fitness-test table the gates name.
2. The same gate check fails twice after two fix attempts.
3. An architecture decision in [decisions.md](decisions.md) is contradicted
   by C or by evidence (example: C fidelity on a reach row needs a per-graph
   input-mode flag, against AD-2/AD-4).
4. Any output for **string** input changes: a unit test, golden, or gate 5
   job that does not go through `parse(Uint8Array)`. AD-2 promises none.
5. A corpus row whose input **is** valid UTF-8 changes (AD-7's proof failed).
6. A reach row loses a line that equalled native on the base and the cause
   is this mission's change (diagnose first; a cause outside the byte model
   is a follow-up).

Push forward (decide and journal) on: helper names and file layout inside
the write-set; how a walker decodes port stdout, as long as both sides use
one decode; test fixtures; wording of ADR-0005 and docs; whether an accepted
entry is retired (it is, when the row equals native).

## Operational readiness

Library change, no service: SLIs, alerts, dashboards and on-call are N/A.
Rollback: Reversible (an additive API; revert the commit). Scale: decoding
is one linear pass over the input; the byte-faithful functions add one
encode/decode per label, linear in label length. Backwards compatibility:
`parse(string)` keeps its type and its output for every well-formed string
(AD-2); `parse` widens to `string | Uint8Array`, a non-breaking addition.

## Diagrams

[data-flow](diagrams/data-flow.md) · [component-map](diagrams/component-map.md)

## Summary (2026-11-30)

**Tasks:** T1 to T5 done, 5 of 5. One fix commit beyond the plan (json writer,
found by gate 5). Pre-squash history: tag `issue-207/pre-squash`.

**Mechanism.** C reads and writes bytes. A naked UTF-8 continuation byte is
copied as one byte and measured as one width (`lib/common/utils.c:htmlEntityUTF8`,
`lib/common/textspan_lut.c:estimate_text_width_1pt`); a lead byte whose
continuation is missing, or a byte from 0xF8 up, is converted as Latin-1 with
one warning per graph. The port's harness decoded such a file as Latin-1, so
the byte became U+0080 to U+00FF, two UTF-8 bytes and two widths. Now
`parse(Uint8Array)` keeps each invalid byte as one escape (U+DC00 + byte),
every byte site encodes it back as that byte, `htmlEntityUTF8` runs C's loop
on the bytes, and `charset=latin1` graphs go through `latin1ToUTF8`.

**Done-when: met.** `1472`, `-Kdot -Tdot` and `-Kdot -Txdot`, bytes in and
`encodeBytes` out, is byte-equal to the carried oracle (38194 and 91537
bytes), and stderr is native's four lines with both named warnings.

**Gates (final).**

| # | Gate | Result |
|---|---|---|
| 1 | `npm run typecheck` | exit 0 |
| 2 | `npm test` | 629 files, 16234 tests passed (base: 627 / 16010) |
| 3 | `bash test/golden/gates.sh` | 5/5 PASS |
| 4 | `npx vitest run test/corpus test/docs` | 27 files, 2893 tests passed |
| 5 | smoke bytediff, 1960 jobs | 1945 identical, 15 changed (all `graphs-b56`), 0 capped; 13 equal native, 2 toward native |
| 6 | reach survey | 210 rows, 0 away from native, 0 lost by content, 0 without a result |

**Toward-native changes (gate 5).** `graphs-b56` sfdp xdot: 98 diff lines
against native on base, 84 on head. `graphs-b56` sfdp plain: 38 on base, 34 on
head. Every changed line equals native's; the rest is sfdp layout drift
(`drift-exonerated`). **Accepted-row changes:** none other.

**Reach rows, engine dot (diff lines against native, base → head).** Full
table with stderr and the seven other engines:
[harness/survey-head.md](harness/survey-head.md).

| id | svg | dot | xdot | plain | json | cmapx |
|---|---|---|---|---|---|---|
| `tree-graphs-directed-Latin1` | 6 → 6 | 2 → 0 | 2 → 0 | 0 → 0 | 50 → 50 | 0 → 0 |
| `1308_1` (q) | 10 → 6 | 2 → 0 | 2 → 0 | 2 → 0 | 802 → 800 | 0 → 0 |
| `1367` | 10 → 6 | 2 → 0 | 2 → 0 | 2 → 0 | 3776 → 3774 | 0 → 0 |
| `1472` | 876 → 6 | 576 → 0 | 1508 → 0 | 426 → 0 | 13156 → 12684 | 0 → 0 |
| `1474` (q) | 3770 → 6 | 323 → 0 | 3471 → 0 | 165 → 0 | 34070 → 33764 | 0 → 0 |
| `1489` (q) | 270 → 6 | 134 → 0 | 302 → 0 | 94 → 0 | 1585 → 1433 | 0 → 0 |
| `1494` (q) | 0 → 0 | 0 → 0 | 0 → 0 | 0 → 0 | 0 → 0 | 0 → 0 |
| `1676` (q) | 205 → 205 | 76 → 76 | 143 → 143 | 34 → 34 | 1301 → 1301 | 2 → 2 |
| `graphs-Latin1` | 6 → 6 | 2 → 0 | 2 → 0 | 0 → 0 | 50 → 50 | 0 → 0 |
| `graphs-b34` | 6 → 6 | 2 → 0 | 2 → 0 | 0 → 0 | 758 → 758 | 0 → 0 |
| `graphs-b56` | 6 → 6 | 14 → 0 | 14 → 0 | 4 → 0 | 1113 → 1113 | 0 → 0 |
| `graphs-b60` | 6 → 6 | 2 → 0 | 2 → 0 | 0 → 0 | 72 → 72 | 0 → 0 |
| `share-Latin1` | 6 → 6 | 2 → 0 | 2 → 0 | 0 → 0 | 58 → 58 | 0 → 0 |
| `windows-Latin1` | 6 → 6 | 2 → 0 | 2 → 0 | 0 → 0 | 58 → 58 | 0 → 0 |

(q) quarantined fuzz input. svg keeps 6 lines by design (prolog). json keeps
most of its count by design (the port prints the same values in
`JSON.stringify`'s layout; the json walk compares values, and passes on the
rows listed below); where a json count moves (`1308_1`, `1367`, `1472`,
`1474`, `1489`) it moves toward native.
`1494` and `1676`: the port stops at a syntax error where `dot` reads on to
the next graph; unchanged, not the byte model.

**Accepted entries retired** (each row passes its walk's own comparator at
head): `1367` (svg, A5); `share-Latin1`, `windows-Latin1` (json, all eight
engines); `graphs-b56` plain on dot, circo, twopi, osage, neato, fdp, sfdp.
None on a reach row is left. The committed walk results and PARITY pages
still show the old verdicts until the maintainer's walks.

**Decisions to review** (journal: 44 entries).

1. AD-2's claim fails for a string holding an unpaired surrogate, in two
   places, both toward native: #343 (`needs-ruling`).
2. `parse` is split into the public `parse` and an internal `parseDecoded`
   for the port's own re-parses (`json.ts`, `xdot-public.ts`).
3. `decodeBytes` keeps a byte-order mark (the round trip must be lossless);
   the grammar's missing BOM rule is #341.
4. The json writer was outside the plan: `stringifyJsonTree(tree, isLatin)`.
5. svg workers keep `renderSvg(text)` for valid UTF-8 input.
6. An entity whose value is a surrogate is U+FFFD, never an escape.
7. C's HTML plain-text fallback is unreachable in C and was not ported.
8. ADR-0005 is Proposed.

**Follow-ups:** #339 (entity values, AD-5), #340 (json `stoj` entities under
`charset=latin1`), #341 (BOM rule), #342 (`chkNum` message bytes, console
sink), #343 (needs-ruling). Comment on #330.

**Review (2026-11-30).** `/code-review` over the mission commit: no Critical,
no Warning, 32 Suggestions and 3 Notes, all applied and amended into the
commit (journal, `review` rows). The library's behaviour is unchanged; the
gates above are the re-run after the fixes. The review also corrected the
gate 6 evidence: `1489` svg, dot and xdot had been recorded as timeouts by a
defect in `survey.mjs` (a late timer, not a hang), and the stderr counts in
the table came from cut lists. The survey was re-run and its files replaced.
Native `fdp` on `1472` gives more than one output from run to run
(`.agent-notes/issue-207.md`); no verdict depends on it.

**Left for the maintainer.** Two issue comments could not be posted from the
review session (denied): the raw-DEL case for #339 and the native `fdp`
variance on `1472` for #316; both are written up in
`.agent-notes/issue-207.md`. `docs-site/guide/api.md:75` and
`docs-site/guide/errors.md:158` still show `parse(dotSource: string)`; the 25
locale copies of the divergences page are stale against the rewritten A5
section. `test/tools/timing.ts`, `test/tools/probe.ts` and
`test/corpus/bench.mjs` still decode invalid files as Latin-1.
