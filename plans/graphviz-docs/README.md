<!-- SPDX-License-Identifier: EPL-2.0 -->
# Mission: our own Graphviz docs, translated, with live samples

Tracking issue: knowvah/dot-engine#470 (sub-issues #471–#483). Plugin docs: knowvah/dot-plugins#113.

At mission start, and after every compaction, read
`~/.claude/docs/reference/autonomous-execution.md` in full, then this file and
the current batch's `overview.md`.

## Objective

A current, complete reference and tutorial for Graphviz as dot-engine runs it,
on dot-engine.knowvah.com, in 24 languages, where every keyword has a small
sample the reader can edit. The work starts from the features in the code, then
matches existing documentation to them, so that undocumented and no longer
supported items show up.

## Branch

`feature/graphviz-docs` in the worktree `~/git/knowvah/dot-engine-graphviz-docs`,
from `origin/main` 1c0848f3. Not part of the issue queue. Never push, and never
open a PR: the user signs and pushes. Hand over at each STOP; one PR each for
batches 1–3, 4–5, 6, and each language group of 7.

## Batches

| Batch | Contents | Ends with | Done |
|---|---|---|---|
| [1](batch-1/overview.md) | T1 feature list, T3 size test, T4 sample component | — | [x] |
| [2](batch-2/overview.md) | T2 assets, holes report, outline | **STOP: outline review** | [x] |
| [3](batch-3/overview.md) | T5 page format, index, two pilot topics | **STOP: look review** | [x] |
| [4](batch-4/overview.md) | T14a tests that the docs follow the code, T6–T9 English topics, T14b tests for changed behaviour | — | [x] |
| [5](batch-5/overview.md) | T10 tutorials, T11 plugins page | hand over for PR | [ ] |
| [6](batch-6/overview.md) | T12 Spanish | **STOP: Spanish review** | [ ] |
| [7](batch-7/overview.md) | T13 other 22 languages | hand over a group at a time | [ ] |

## Stop and ask the user when

1. A STOP above is reached.
2. The size test exceeds a GitHub Pages limit or a 10-minute build.
3. A page needs a change in `src/`. File a bug, set the status, and go on unless
   the page makes no sense without it.
4. The C and the docs conflict in a way evidence cannot settle.
5. The same gate fails twice, or a file outside the write-set must change.
6. Work contradicts [decisions.md](decisions.md), or anything would write to
   `~/git/sseely/` or post to GitLab.

## Decide and log in the [journal](decision-journal.md)

Wording, sample choice, page grouping within the reviewed outline, glossary
terms, and adding a test the criteria imply. Log each in the journal.

## Quality gates

Run the first three at the same time; they do not depend on each other once
`npm run parser:regen` has run. Watch the load average: other sessions share
this machine.

```
- command: npm run typecheck
  pass: exit 0
  on_fail: fix_and_rerun
- command: npx vitest run --shard=<1..3>/3 --maxWorkers=3   (three at once)
  pass: all three exit 0
  on_fail: fix_and_rerun
- command: npm run docs:build
  pass: exit 0, under 10 minutes
  on_fail: fix_and_rerun
- command: npm run docs:i18n-status
  pass: 0 missing pages; no locale gains a stale page outside batches 6 and 7
  on_fail: fix_and_rerun
- command: git diff --name-only --cached
  pass: only the task's write-set, and nothing under src/
  on_fail: stop
- command: npm run codeql:gate   (before each hand-over)
  pass: exit 0
  on_fail: stop
```

## Documents

- [decisions.md](decisions.md): decisions, catalog schema, operations, baseline
- [diagrams/data-flow.md](diagrams/data-flow.md),
  [diagrams/component-map.md](diagrams/component-map.md)
- `outline.md`, `page-format.md`, `translation-notes.md`, `findings/`: written
  by T2, T5, T12 and as named in the specs
