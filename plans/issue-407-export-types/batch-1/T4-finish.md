<!-- SPDX-License-Identifier: EPL-2.0 -->

# T4: ADR amendment, ruling issue, gates, squash

## Task

1. **ADR-0007 amendment**
   ([AD-6](../decisions.md#ad-6-adr-0007-gets-a-dated-amendment)). Add a
   dated section at the end of `docs/adr/0007-read-graph-api.md`: the #407
   ruling of 2026-12-18, what it makes public (type exports of `Node`, `Edge`,
   `GraphInfo`, `GraphKind`, `AttrKind`, `IdMap`), which sentences it
   supersedes (decision 1's second sentence; the first rejected alternative),
   and that `readGraph` is unchanged. Do not edit the original text.
2. **One issue** with `gh issue create`, labels `needs-ruling` and
   `documentation`. No `@` mentions. Search open issues first. It asks:
   - The 19 refer to 48 more types that no entry exports. List the 21 in
     `typedoc.json` with the member that refers to each, and the 27 below
     them. Get the current list by exporting layer by layer in a `$TMPDIR`
     copy until typedoc is silent (planning: 20, 20, 10, 17). Options: keep
     them unexported; export the few a caller has to write down
     (`XdotPoint`, `XdotAlign`, `XdotColorStop`, `DebugRecord`, and
     `RendererPlugin`'s parameter types); export all.
   - ADR-0007 rejected publishing `Node` and `Edge` because it "would freeze
     the port's internals". Is a field change on the exported model types a
     breaking change?
   Put its number in the header comment of `test/docs/api-typedoc.test.ts`.
3. **Gates** 1 to 6 and the extras in the
   [README](../README.md#quality-gates). For the base bundles, build in a
   `git worktree` of the base under `$TMPDIR` and remove it afterwards.
4. **Journals:** one row in `plans/decision-journal.md`;
   `.agent-notes/issue-407.md` with what typedoc does (the comment on an
   export statement counts and one on a specifier does not;
   `intentionallyNotExported` takes `path:Name` and reports unused entries;
   exporting a type can expose the next layer).
5. **Comment on #407:** the result, the entry of each type, the new issue, and
   the ADR-0007 conflict. Do not close #407.
6. Mark the batch done in the README, add a Summary, and squash as the README
   says.

## Write-set

`docs/adr/0007-read-graph-api.md`, `test/docs/api-typedoc.test.ts` (header
comment), `plans/decision-journal.md`, `.agent-notes/issue-407.md`, this brief
directory.

## Acceptance criteria

- Given the squashed head, when `git log --oneline <base>..` runs, then it
  shows one commit with the footer `Refs: #407`.
- Given ADR-0007's diff, when read, then it only adds lines.
- Given the new issue, when read, then it lists every type in `typedoc.json`'s
  `intentionallyNotExported`.

**Observability:** N/A — no new observable operations.
**Rollback:** Reversible (the tag keeps the per-task history).
