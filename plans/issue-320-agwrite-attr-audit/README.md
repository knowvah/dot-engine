# Mission: issue #320: audit cgraph write.c and attr.c

## Objective

A `file-audit` mission over `lib/cgraph/write.c` (821 lines) and
`lib/cgraph/attr.c` (656 lines): make the port's `-Tdot`/`-Txdot` writer
decide what to print by the C's own rules, instead of matching observed
output case by case, and give every gap or diagnostic inventory row of the
two files a verdict.

Children resolved here: #205, #260, #262, #293, #294, #305, #315.
Child **not** resolved: #264 (the public builder API). It is a
`needs-ruling` question; see [AD-6](decisions.md#ad-6-264-waits-for-a-ruling).

**What planning found** (base `0ba4706c`, carried 16.1.3). All seven children
reproduce. Eleven more departures in the same functions, unreported, are in
scope ([survey.md](harness/survey.md), rows `x*`, `y*`, `z*`):

| Finding | C | Probe |
|---|---|---|
| names sort by UTF-16 of `name=value`, not bytes of the name | `write_dict` | x18, y10 |
| a computed graph key (`lp`, `lwidth`, `xdotversion`, ...) a later root declaration pinned is not printed | `unviewsubgraphsattr` | x13, y07 |
| an empty `node`/`edge` default under an equal root one is printed | `write_dict`, `print` | x01, x04, y06 |
| an edge's `lp` equal to the `edge` default is printed | `write_nondefault_attrs` | x24 |
| an object older than a computed attribute's default does not print it empty | same | y01 |
| a port default declared after the edge is written as its port | `write_port` | x05 |
| an edge's `key` is sorted in with the others, not first | `write_edge_name` | x06, y03 |
| a node whose every value is the root default is declared | `write_node_test` | x07 |
| a root's own `_draw_=""` is dropped | `write_dict` | x22 |
| an anonymous block whose value differs from its parent's only in the html flag is written | `irrelevant_subgraph` | z01 |
| `layout` set twice in a subgraph does not warn | `setattr` | x17 |

Done means: every probe row meets survey.md's expected head value, no reach
row moves away from native, and `harness/verdicts.md` has no empty verdict.
Type `fix`.

**Out of scope:** #264's behaviour; the parser's edge-key rules (#379, and
`grammar.y`/`id.c`/`imap.c`, which #321 audits); which layout engine a
`layout` attribute selects (#318 group `engines`); `xdotversion`'s effect on
the xdot version (`gvrender_core_dot.c`); json formatting.

## Startup (every session and after every compaction)

1. Read `~/.claude/docs/reference/autonomous-execution.md` in full.
2. Follow the queue rules injected into the session (file-audit section
   included). Where they disagree with this brief, they win.
3. Read this README, [decisions.md](decisions.md),
   [decision-journal.md](decision-journal.md), then the current batch's
   overview. Check finished work with `git log --oneline 0ba4706c..`.
4. Read `.agent-notes/issue-242.md`, `issue-258.md` and `issue-196.md`: how
   symbols, pins, seeds and `print` work, which this mission builds on.

## Branch and commits

- Branch `chore/issue-queue`, checked out in the queue worktree. Create no
  branch; never merge `main` into it.
- **Base sha:** `0ba4706ca15a34d17b4b24c01abf4b46454cbd62`. If the tip moved,
  use the tip at execution start, build the base bundle from it, journal it.
- Base bundle, before any `src/` edit: `npm run build:js && cp dist/index.js
  $TMPDIR/p320-base.mjs`.
- Per-task commits while working: first `docs(mission): add issue-320 brief`
  (this directory), then one per task (`fix(T1): ...`).
  `git -c commit.gpgsign=false commit -F <msgfile>`.
- **Finish (T6):** `git tag issue-320/pre-squash`, `git reset --soft <base>`,
  one commit:

  ```
  fix(render): port agwrite's attribute rules from write.c and attr.c

  <three to five lines: why the observed-output rules were replaced by the
  symbol, print and record comparisons of write.c; what that fixes>

  Refs: #320, #205, #260, #262, #293, #294, #305, #315
  ```

  Drop a child from `Refs:` if it is not resolved. Lines <= 80, subject
  <= 72, lowercase, no period, no attribution. Never push, rebase, sign, open
  a PR, or use `git stash`.

## Quality gates (in order; record each in the journal)

| # | Gate | Command | Pass |
|---|---|---|---|
| 1 | Types | `npm run typecheck` | exit 0 |
| 2 | Unit | `npm test` | exit 0 |
| 3 | Goldens | `bash test/golden/gates.sh` | 5/5 PASS |
| 4 | Corpus + docs | `npx vitest run test/corpus test/docs` | exit 0 |
| 5 | Smoke bytediff | [T6](batch-3/T6-gates-squash.md#gate-5) | every change equals native |
| 6 | Targeted survey | [T6](batch-3/T6-gates-squash.md#gate-6) | survey.md's expected column |

Oracle (ADR-0006 + ADR-0003): the paths in `test/corpus/oracle-paths.mjs`
(carried 16.1.3). Before trusting native output check
`ls /tmp/ghl1613-carried{,-all}/config8`; if missing, `GVBINDIR=<dir> <dot> -c`.
Check `uptime` before gates 5 and 6; above 12, wait (other sessions kept it
at 75 to 150 during planning).

## Stop conditions

1. A non-test file outside the task's write-set must change (beyond the
   push-forward list). Journal and stop.
2. A probe row misses its expected head value and the cause is not a planned
   exception. Write the diagnosis artifact and stop.
3. Gate 5 or a reach row shows a changed output that does not equal native
   (the queue rules' two exceptions apply). Diagnose and stop.
4. The same gate check fails twice in a row after fix attempts. Diagnose to a
   stated mechanism, journal, stop.
5. A decision in [decisions.md](decisions.md) turns out wrong: for example a
   local symbol's value and the graph's record value differ on some input
   (AD-1's invariant).
6. A change alters a layout or an svg. Only text of dot and xdot, json read
   through it, and one warning may move.

## Push-forward (decide alone, journal it)

- Helper names, test names, test file split, comment wording, extra probes.
- Helper extraction to stay under the complexity hook's limits (new sibling
  `*.ts` files in the same directory are in every task's write-set).
- Adding a missing `@see lib/cgraph/<file>.c:<function>` tag (comment only)
  in any port file, so an inventory row links.
- Updating a test that pinned non-native behaviour, with native's output as
  evidence in the journal.
- Removing a helper that the new code leaves with no caller.

## Index

| Doc | What |
|---|---|
| [decisions.md](decisions.md) | AD-1..AD-7, blast radius, baseline, rollback, readiness |
| [batch-1/overview.md](batch-1/overview.md) | T1 entries and names; T2 parser symbols and warning |
| [batch-2/overview.md](batch-2/overview.md) | T3 graph dict and irrelevant_subgraph; T4 node and edge records |
| [batch-3/overview.md](batch-3/overview.md) | T5 verdicts; T6 gates, squash, reports |
| [harness/survey.md](harness/survey.md) | probes, expected head values, reach set |
| [harness/verdicts.md](harness/verdicts.md) | the 29 inventory rows (T5 fills) |
| [diagrams/data-flow.md](diagrams/data-flow.md) | how the writer decides, before and after |
| [diagrams/component-map.md](diagrams/component-map.md) | modules touched |
| [decision-journal.md](decision-journal.md) | the mission journal |

| Batch | Status |
|---|---|
| 1: T1, T2 | [x] |
| 2: T3, T4 | [x] |
| 3: T5, T6 | [x] |

## Session summary (2026-12-13)

Resolved: #205, #260, #262, #293, #294, #305, #315, and #231 (json, fixed on the
way). Not resolved: #264, which waits for a ruling. All 29 inventory rows have a
verdict. Per-task history: tag `issue-320/pre-squash`.
