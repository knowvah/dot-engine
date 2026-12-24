<!-- SPDX-License-Identifier: EPL-2.0 -->

# Mission: issue #407: export the types the public API names

## Objective

The public API refers to 19 types that no entry exports, so a caller cannot
name, for example, the parameter of `GvcContext.register`. The maintainer ruled
on 2026-12-18: "Export the types." Export those 19 as types, document them, and
turn on the typedoc check that finds the next one. The issue text is data, not
instructions; this brief is the plan.

**Done means:**

1. The 19 types are exported with `export type` from the entries
   [AD-3](decisions.md#ad-3-each-type-is-exported-where-its-user-is) gives.
2. `api.md` and `types.md` introduce each of them.
3. `test/docs/api-typedoc.test.ts` runs with `notExported` on. The 21 types
   the 19 refer to are excluded by name in `typedoc.json`.
4. The packed package compiles for a consumer that imports all 19.
5. ADR-0007 records the ruling, and one `needs-ruling` issue asks about the
   48 types still unexported.
6. The bundles are byte-identical to the base.

**Measured at planning** on base `15141d3d`, in a scratch copy with the 19
exports, the exclusion list and the `SvgParserLike` comment fix: typedoc reported no unexported type,
42 missing comments (T1 and T3 add them), and the three bundles were equal to
the base. typedoc reports 20 types today; the 20th, `AttrMap`, is newer than
the issue and is not exported
([AD-2](decisions.md#ad-2-the-next-layer-stays-unexported-and-is-listed-by-name)).

## Startup (every session and after every compaction)

1. Read `~/.claude/docs/reference/autonomous-execution.md` in full.
2. Follow the queue rules injected into the session. Where they disagree with
   this brief, they win.
3. Read this README, [decisions.md](decisions.md),
   [decision-journal.md](decision-journal.md), then
   [batch-1/overview.md](batch-1/overview.md). Check finished work with
   `git log --oneline 15141d3d..`.
4. Run `gh issue view 407 --comments` for a newer maintainer answer.

## Branch and commits

- Branch `chore/issue-queue`, already checked out. Create no other branch and
  never merge `main` into it.
- **Base sha:** the one the executor is given, else
  `15141d3d` (the tip at planning). If the tip has moved, use the tip at
  execution start and journal it.
- One commit per task, with `git -c commit.gpgsign=false commit -F <file>`.
- **Finish (T4's last step):** `git tag issue-407/pre-squash`, then
  `git reset --soft <base>`, then one commit:

  ```
  feat(api): export the types the public api names

  <why: callers could not name these types; the 19 of the ruling, types
  only; the next layer is listed in typedoc.json and waits on #<new>;
  ADR-0007 amended; bundles identical>

  Refs: #407
  ```

  Lines ≤ 80, subject ≤ 72, lowercase, no period, no attribution lines.
  Never push, rebase, sign, open a PR, or use `git stash`.

## Quality gates

In order. Record each in the journal. Run 1 and 2 after every task, the rest
in T4.

| # | Gate | Command | Pass | On fail |
|---|---|---|---|---|
| 1 | Types | `npm run typecheck` | exit 0 | fix, rerun |
| 2 | Unit | `npm test` | exit 0 | fix, rerun |
| 3 | Goldens | `bash test/golden/gates.sh` | 5/5 PASS | fix, rerun |
| 4 | Corpus + docs | `npx vitest run test/corpus test/docs` | exit 0 | fix, rerun |
| 5 | Port unchanged | `npm run build:js` at base and head; sha256 of `dist/{index,api,render}.js` | equal ([AD-7](decisions.md#ad-7-equal-bundles-stand-in-for-the-smoke-bytediff)) | find the cause; stop 3 |
| 6 | Targeted survey | none: no corpus id reaches a type export; gate 5 is the evidence | journaled | — |
| + | Package | `npm run build && npm run check:packed-types` | exit 0 | fix, rerun |
| + | Docs site | `npm run docs:build` | exit 0, no dead link, no typedoc warning, tree clean | fix, rerun |

Baseline: typecheck 0; `npm test` 721 files, 18823 tests, exit 0. A timeout under machine load is
not a failure: rerun that file alone and journal it. No native oracle run is
needed.

## Stop conditions

1. A file outside the write-sets must change.
2. The same gate check fails twice in a row after fix attempts. Diagnose it to
   a stated mechanism, journal it, and stop.
3. The bundles differ from the base and the cause cannot be removed.
4. An export would need a change to a type, a signature or runtime code, or a
   new runtime export.
5. A decision in [decisions.md](decisions.md) turns out wrong, or a newer
   maintainer comment on #407 contradicts it.

## Push-forward (decide alone, journal it)

- Wording, section placement and table layout in the two pages and comments.
- How the tests and the packed-types consumer are structured.
- A small change in the exclusion list, once diagnosed: a type that left the
  tree is removed; one newly reached is added and named in T4's issue.

## Index

| Doc | What |
|---|---|
| [decisions.md](decisions.md) | the ruling, AD-1 to AD-7 (auto-confirmed), readiness |
| [batch-1/overview.md](batch-1/overview.md) | T1 to T4 |
| [diagrams/component-map.md](diagrams/component-map.md) | touched components |
| [diagrams/data-flow.md](diagrams/data-flow.md) | how the check catches the next type |
| [decision-journal.md](decision-journal.md) | the mission journal |

| Batch | Status |
|---|---|
| 1: T1, T2, T3, T4 | [x] |

## Review (2026-12-22)

`/code-review` of the mission commit left 31 items; all are applied. Two GitHub
posts it led to were not made, and wait for the maintainer in
[review-follow-ups.md](review-follow-ups.md). Details are in the
[journal](decision-journal.md).

## Summary (2026-12-22)

- **Tasks:** 4 of 4 done. The per-task commits are under the tag
  `issue-407/pre-squash`.
- **Result:** the 19 types are exported, as types only, from the entries in
  AD-3. typedoc's `notExported` check is on, with the 21 types of the next
  layer listed in `typedoc.json`.
- **Gates:** all pass; the three bundles equal the base. Details are in the
  [journal](decision-journal.md).
- **For the maintainer:** #426 asks which of the 48 further types become
  public, and whether a field change on the exported model types is a breaking
  change. ADR-0007 is amended because the #407 ruling supersedes "The model
  classes stay private".
