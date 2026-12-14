# Mission: issue #321: audit cgraph id.c, imap.c and grammar.y

## Objective

A `file-audit` mission over `lib/cgraph/grammar.y`, `lib/cgraph/id.c` and
`lib/cgraph/imap.c`: give the port cgraph's name-to-id map, make the parser's
statements do what the grammar's actions do, and give every gap or diagnostic
inventory row of the three files a verdict.

Resolved here: #284, #286 and #379. #379 (a repeated edge key makes an extra
edge) has its own ticket, but its cause is `bindattrs`, `endedge` and
`newedge`, which this audit must port in full ([AD-1](decisions.md#ad-1-scope)).
**Not** here: #206 and the U+0001 mark. The maintainer moved them to #385.

**What planning found** (base `ef7f70d1`, carried 16.1.3). The children
reproduce. These departures in the same functions are also in scope
([survey.md](harness/survey.md)):

| Finding | C | Probe |
|---|---|---|
| a node list (`a, b [..]`, `a, b -> c, d`) is a syntax error | `nodelist` rule, `getedgeitems` | l01..l10 |
| `<x> + "y"` stays html, and its second mark byte leaks | `concat` | c02, c03, c06 |
| a keyed edge takes an anonymous id, so later nameless subgraphs are misnumbered | `idmap` | k02 |
| `edge [key=x]` becomes a default and is printed | `bindattrs`, `attrstmt` | k05 |
| a second key on a strict edge overwrites the edge; C drops that statement | `agedge` | k06, k07, k16 |
| `a -- b; b -- a` with keys is two strict edges in C | `agedge` | k08, k20, k21 |
| ports are not swapped when a statement finds the edge written the other way | `newedge` | p01, k09 |
| attributes after a subgraph (`{ a } [<foo>=1]`) are dropped, so the first spelling of a name is lost | `endnode`, `bindattrs` | s12 |
| `attribute macros not implemented` ends with a newline; C's does not | `nomacros` | s03 |
| two nameless objects in one message or label print the same name | `agnameof` (static buffer) | n05, b02..b05 |
| `\G` is empty in a nameless graph | `agnameof` | g01 |
| 1000 nested blocks throw a raw `RangeError` | parser contract | survey, Nesting |

Done means: every probe meets survey.md's expected head value, the smoke
bytediff shows no change, and `harness/verdicts.md` has no empty verdict.
Type `fix`.

**Out of scope:** the html mark (#385); `edge.c:agedge` for API callers (T7
files it); `utils.c:fillMap`'s pointer key (b07); `agconcat` into an existing
graph; the scanner, except where a message moves because a node list parses.

## Startup (every session and after every compaction)

1. Read `~/.claude/docs/reference/autonomous-execution.md` in full.
2. Follow the queue rules injected into the session (file-audit section
   included). Where they disagree with this brief, they win.
3. Read this README, [decisions.md](decisions.md),
   [decision-journal.md](decision-journal.md), then the current batch's
   overview. Check finished work with `git log --oneline ef7f70d1..`.
4. Read `.agent-notes/issue-320.md`, and `plans/issue-194-percent-anon-names/`
   (README and decisions): how `%` graph names were ported.
5. Read the C trees with `cat` or the Read tool: a `sed` on those paths was
   denied during planning, because edits there are.

## Branch and commits

- Branch `chore/issue-queue`, checked out in the queue worktree. Create no
  branch; never merge `main` into it.
- **Base sha:** `ef7f70d14996bc8e28c128a96b6ebb4737a372c8`. If the tip moved,
  use the tip at execution start, build the base bundle from it, journal it.
- Base bundle, before any `src/` edit: `npm run build:js && cp dist/index.js
  $TMPDIR/p321-base.mjs`.
- Per-task commits while working: first `docs(mission): add issue-321 brief`
  (this directory), then one per task (`fix(T1): ...`).
  `git -c commit.gpgsign=false commit -F <msgfile>`.
- **Finish (T7):** `git tag issue-321/pre-squash`, `git reset --soft <base>`,
  one commit:

  ```
  fix(parser): port cgraph's name map and grammar actions

  <three to five lines: names go through one id map as in id.c; node lists,
  edge keys and string concatenation now follow grammar.y; what callers see:
  a parsed edge key is Edge.name, no longer an attribute>

  Refs: #321, #284, #286, #379
  ```

  Drop a child from `Refs:` if it is not resolved. Lines <= 80, subject
  <= 72, lowercase, no period, no attribution (queue rules). Never push,
  rebase, sign, open a PR, or use `git stash`.

## Quality gates (in order; record each in the journal)

| # | Gate | Command | Pass |
|---|---|---|---|
| 1 | Types | `npm run typecheck` | exit 0 |
| 2 | Unit | `npm test` | exit 0 |
| 3 | Goldens | `bash test/golden/gates.sh` | 5/5 PASS |
| 4 | Corpus + docs | `npx vitest run test/corpus test/docs` | exit 0 |
| 5 | Smoke bytediff | [T7](batch-3/T7-gates-squash.md#gate-5) | no changed output |
| 6 | Targeted survey | [T7](batch-3/T7-gates-squash.md#gate-6) | survey.md's expected column |

Oracle (ADR-0006 + ADR-0003): the paths in `test/corpus/oracle-paths.mjs`
(carried 16.1.3). Before trusting native output check
`ls /tmp/ghl1613-carried{,-all}/config8`; if missing, `GVBINDIR=<dir> <dot> -c`.
Check `uptime` before gates 5 and 6; above 12, wait (other programs kept it at
50 to 90 during planning; journal it if it never falls).

## Stop conditions

1. A non-test file outside the task's write-set must change (beyond the
   push-forward list). Journal and stop.
2. A probe misses its expected head value and the cause is not listed in
   survey.md. Write the diagnosis artifact and stop.
3. Gate 5 shows a changed output that does not equal native (the queue rules'
   two exceptions apply). Diagnose and stop.
4. The same gate check fails twice in a row after fix attempts. Diagnose to a
   stated mechanism, journal, stop.
5. A decision in [decisions.md](decisions.md) turns out wrong.
6. A public function signature or an exported type's required field must change,
   beyond what decisions.md lists under API contracts.

## Push-forward (decide alone, journal it)

- Helper names, test names, test file split, comment wording, extra probes.
- Helper extraction to stay under the complexity hook's limits: new sibling
  `*.ts` files in the same directory are in every task's write-set.
- Adding a missing `@see lib/cgraph/<file>:<function>` tag (comment only) in
  any port file, so an inventory row links.
- Updating a test that pinned non-native behaviour, with native's output as
  evidence in the journal.
- Removing a helper that the new code leaves with no caller.

## Index

| Doc | What |
|---|---|
| [decisions.md](decisions.md) | AD-1..AD-9, blast radius, baseline, rollback, readiness |
| [batch-1/overview.md](batch-1/overview.md) | T1 id map; T2 grammar |
| [batch-2/overview.md](batch-2/overview.md) | T3 edges and keys; T4 `%` nodes |
| [batch-3/overview.md](batch-3/overview.md) | T5 `agnameof`; T6 verdicts; T7 gates, squash |
| [harness/survey.md](harness/survey.md) | probes, expected head values, reach set |
| [harness/verdicts.md](harness/verdicts.md) | the 31 inventory rows and 16 tagged functions (T6 fills) |
| [diagrams/data-flow.md](diagrams/data-flow.md) | name to id to printed name |
| [diagrams/component-map.md](diagrams/component-map.md) | modules touched |
| [decision-journal.md](decision-journal.md) | the mission journal |

| Batch | Status |
|---|---|
| 1: T1, T2 | [x] |
| 2: T3, T4 | [x] |
| 3: T5, T6, T7 | [x] |
