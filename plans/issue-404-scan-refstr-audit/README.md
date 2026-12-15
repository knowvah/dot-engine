# Mission: issue #404: audit cgraph scan.l and refstr.c

## Objective

A `file-audit` mission over `lib/cgraph/scan.l` and `lib/cgraph/refstr.c`: make
the port's three lexers do what scan.l's byte rules do, move the html flag out
of reach of input, make every reader of a name or a value see C's text, and give
every gap, diagnostic and named inventory row of the two files a verdict.

Children: #341 (BOM), #342 (chkNum's byte), #385 (the html mark), and #206 (html
names leak the mark), which #385 resolves with it (maintainer, 2026-12-13).

**What planning found** (base `0ef01f9b`, carried 16.1.3, 56 probes in
[harness/survey.md](harness/survey.md)): the children reproduce. In the same
functions:

| Finding | C | Probe |
|---|---|---|
| a BOM is skipped only when no LETTER or DIGIT follows it (flex longest match); after a number, yyless gives back its first byte and the BOM rule then skips it | `"\xEF\xBB\xBF"` rule, NAME, NUMBER | b01..b10 |
| `#line N "file"` changes neither chkNum's line nor its file, nor aagerror's `file: ` prefix | `ppDirective`, `storeFileName`, `chkNum`, `aagerror` | l01, l12, l16..l18 |
| an html value in any attribute is read with its mark: `color=<red>`, `shape=<box>`, `width=<2>` are lost, `URL=<u>` prints the mark | `agxget` gives text, only `aghtmlstr` callers see the flag | v01, h15 |
| a NUL byte ends the line in native (`fgets` + `strlen`), not in the port | `io.c:ioread`, outside these files | z01, z02 (follow-up) |

Done means: every probe meets survey.md's expected head value, gate 5 shows no
changed output that does not equal native, `harness/verdicts.md` has no empty
verdict, and no output or message of any probe holds the mark. Type `fix`.

**Out of scope:** `io.c:ioread`'s NUL handling (T5 files it); #342 for *string*
input ([AD-6](decisions.md#ad-6-chknums-byte-342), T5 opens a `needs-ruling`
issue); layout differences with another cause (each gets its own issue).

## Startup (every session and after every compaction)

1. Read `~/.claude/docs/reference/autonomous-execution.md` in full.
2. Follow the queue rules injected into the session (file-audit section
   included). Where they disagree with this brief, they win.
3. Read this README, [decisions.md](decisions.md),
   [decision-journal.md](decision-journal.md), then the current batch's
   overview. Check finished work with `git log --oneline 0ef01f9b..`.
4. Read `.agent-notes/issue-207.md`, `issue-321.md`, `issue-320.md`,
   `issue-167.md`, and ADR-0005 (`docs/adr/0005-byte-faithful-input.md`).
5. Read the C trees with `cat` or the Read tool; never write there.

## Branch and commits

- Branch `chore/issue-queue`, checked out in the queue worktree. Create no
  branch; never merge `main` into it.
- **Base sha:** `0ef01f9b8c40d8a5c4ea9d70e52aa38700956a76`. If the tip moved,
  use the tip at execution start, build the base bundle from it, journal it.
- Base bundle, before any `src/` edit: `npm run build:js && cp dist/index.js
  $TMPDIR/p404-base.mjs`.
- Per-task commits while working: first `docs(mission): add issue-404 brief`
  (this directory), then one per task (`fix(T1): ...`).
  `git -c commit.gpgsign=false commit -F <msgfile>`.
- **Finish (T5):** `git tag issue-404/pre-squash`, `git reset --soft <base>`,
  one commit:

  ```
  fix(parser): port scan.l's byte rules and an html flag input cannot forge

  <three to five lines: a BOM and a number's trailing byte follow scan.l;
  #line names the file in messages; the html mark is U+DFFF, which no input
  holds; names and attribute values read as C's text everywhere but the
  aghtmlstr sites; getAttr still returns U+0001 for an html value>

  Refs: #404, #341, #342, #385, #206
  ```

  Drop a child from `Refs:` if it is not resolved (#342 stays listed: its
  byte-input half is resolved, say so in the body). Lines <= 80, subject
  <= 72, lowercase, no period, no attribution (queue rules). Never push,
  rebase, sign, open a PR, or use `git stash`.

## Quality gates (in order; record each in the journal)

| # | Gate | Command | Pass |
|---|---|---|---|
| 1 | Types | `npm run typecheck` | exit 0 |
| 2 | Unit | `npm test` | exit 0 |
| 3 | Goldens | `bash test/golden/gates.sh` | 5/5 PASS |
| 4 | Corpus + docs | `npx vitest run test/corpus test/docs` | exit 0 |
| 5 | Smoke bytediff | [T5](batch-3/T5-verdicts-gates.md#gate-5) | queue rules |
| 6 | Targeted survey | [T5](batch-3/T5-verdicts-gates.md#gate-6) | survey.md's expected column |

Baseline at the base: typecheck 0; `npm test` 715 files / 18559 tests; gates.sh
5/5. Oracle (ADR-0006 + ADR-0003): the paths in `test/corpus/oracle-paths.mjs`
(carried 16.1.3). Before trusting native output check
`ls /tmp/ghl1613-carried{,-all}/config8`; if missing, `GVBINDIR=<dir> <dot> -c`.
Check `uptime` before gates 5 and 6; above 12, wait (other programs kept it at
28 to 75 during planning; journal it if it never falls).

## Stop conditions

1. A non-test file outside the task's write-set must change (beyond the
   push-forward list). Journal and stop.
2. A probe misses its expected head value and the cause is not listed in
   survey.md. Write the diagnosis artifact; if the cause is outside scan.l,
   refstr.c and the readers this brief sweeps, file it (queue rules) and go
   on; otherwise stop.
3. Gate 5 shows a changed output that does not equal native (the queue rules'
   two exceptions apply). Diagnose and stop.
4. The same gate check fails twice in a row after fix attempts. Diagnose to a
   stated mechanism, journal, stop.
5. A decision in [decisions.md](decisions.md) turns out wrong, in particular
   AD-3 (the attribute map's `get` returns text): if a C reader that does not
   call `aghtmlstr` is found to need the flag, stop.
6. A public function signature or an exported type's required field must change,
   beyond what decisions.md lists under API contracts.

## Push-forward (decide alone, journal it)

- Helper names, test names, test file split, comment wording, extra probes.
- Helper extraction to stay under the complexity hook's limits: new sibling
  `*.ts` files in the same directory are in every task's write-set.
- Adding a missing `@see lib/cgraph/<file>:<function>` tag (comment only) in
  any port file, so an inventory row links.
- Updating a test that pinned non-native behaviour (the U+0001 mark in a test,
  a leaked mark), with native's output as evidence in the journal.
- In T2 and T3: any `src/` file whose only change is a read moving to the
  accessor decisions.md names (`attrs.get` to `getRaw`, `.name` to `agNameOf`).
- Removing a helper that the new code leaves with no caller.

## Index

| Doc | What |
|---|---|
| [decisions.md](decisions.md) | AD-1..AD-8, blast radius, readiness |
| [batch-1/overview.md](batch-1/overview.md) | T1 scanner; T2 value readers |
| [batch-2/overview.md](batch-2/overview.md) | T3 name readers; T4 the mark |
| [batch-3/overview.md](batch-3/overview.md) | T5 verdicts, gates, squash |
| [harness/survey.md](harness/survey.md) | probes, expected head values, reach set |
| [harness/verdicts.md](harness/verdicts.md) | the inventory rows and scan.l's rules |
| [diagrams/data-flow.md](diagrams/data-flow.md) | input bytes to a value reader |
| [diagrams/component-map.md](diagrams/component-map.md) | modules touched |
| [decision-journal.md](decision-journal.md) | the mission journal |

| Batch | Status |
|---|---|
| 1: T1, T2 | [x] |
| 2: T3, T4 | [x] |
| 3: T5 | [x] |
