<!-- SPDX-License-Identifier: EPL-2.0 -->

# T6: gates, journals, comment, squash

## Task

1. Run gates 1 to 6 and the two extras of the
   [README](../README.md#quality-gates). Build the base bundle in a `git worktree`
   of the base under `$TMPDIR`, and remove it afterwards. Independent gates can
   run together while `uptime` stays below 12.
2. **Journals:** one row in `plans/decision-journal.md`. In `.agent-notes/`: write
   `issue-426.md` (a published `const enum` fails under `isolatedModules`;
   `@property` does not document a re-exported type's members, and
   `intentionallyNotDocumented` does), and update `issue-407.md`, whose
   observations on the exclusion list, on `endEdge` drawing and on outside edge
   labels no longer hold.
3. **Comment on #426:** the entry of each group of types, the six enum values and
   why they are plain enums, the edge contract change and what a renderer written
   for 2.21 must change, and the
   [AD-4](../decisions.md#ad-4-the-contract-change-ships-as-feat) question (minor or
   major). Do not close the issue.
4. Mark the batches done in the README, add a Summary, and squash as the README
   says.

## Gate 6: targeted survey

The change can reach every edge with a label, a hot spot or special drawing, in
every format. Two parts, both base against head, 0 differences expected:

- `bytediff.ts` over an ids file: every applicable manifest id whose source matches
  `headlabel|taillabel|xlabel|labelurl|edgeurl|edgehref|headurl|tailurl|decorate|tapered|labelaligned|(label|head|tail|edge)tooltip`
  (28 ids at planning), all engines, formats `svg,xdot,json,plain,cmapx,imap,dot`.
- `harness/compare.mjs` over every shard, which also compares messages.

Equal output means conformance to native cannot have changed, so no native run is
needed.

## Write-set

`plans/decision-journal.md`, `.agent-notes/issue-426.md`,
`.agent-notes/issue-407.md`, this brief directory.

## Acceptance criteria

- Given the squashed head, when `git log --oneline <base>..` runs, then it shows one
  commit with the footer `Refs: #426`.
- Given the bytediff reports, when read, then `diffs` and `capped` are empty.
- Given `git grep '#426' -- src test typedoc.json`, when read, then no line says the
  issue is still open.

**Observability:** N/A — no new observable operations.
**Rollback:** Reversible (the tag keeps the per-task history).
