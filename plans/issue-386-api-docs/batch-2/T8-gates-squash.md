<!-- SPDX-License-Identifier: EPL-2.0 -->

# T8: follow-ups, docs build, gates, journals, squash

## Task

1. **Follow-up issues** ([AD-7](../decisions.md#ad-7-two-follow-up-issues-filed-by-t8)),
   with `gh issue create`:
   - Translations: labels `documentation` and `follow-up`. Title
     `docs(i18n): translate the api, types, overview, recipes … edits of #386`.
     The body lists every English page whose prose changed (`git diff --stat
     <base> -- docs-site/guide`). It says the 23 locale copies carry mirrored
     fences, keep their old `sourceHash`, and show the stale banner. It
     offers, as a separate option for the maintainer, making translation-lint
     skip fences on stale pages.
   - Unexported types: labels `needs-ruling` and `documentation`. Re-measure
     with `npx typedoc --emit none --validation.notDocumented false
     --validation.notExported --logLevel Warn`, and list each type with the
     member that references it. Also name the internal types the docs use
     (AD-2's list in `api-signatures.test.ts`). The question: export them
     (adds API), or document them as internal.
   - The body of each issue is plain text, with no `@` mentions.
2. `npm run docs:build`: exit 0 and no dead-link error. Journal the time.
   Afterwards `git status --short` must show nothing new (`docs-site/reference`
   and `i18n-hashes.json` are ignored).
3. Gates 1–4 from the [README](../README.md#quality-gates-in-order-record-each-in-the-journal).
4. <a id="gate-5"></a>**Gate 5 (port unchanged).**
   - Comments only: for each `src/**/*.ts` file in `git diff --name-only
     <base> -- src`, print the base and head versions with
     `ts.createPrinter({ removeComments: true })` (a one-off script under
     `$TMPDIR`) and require identical output. Journal the file list.
   - Bundles: `npm run build:js` in `$TMPDIR/base386` and here. The sha256 of
     `dist/index.js`, `dist/api.js` and `dist/render.js` must be equal. Equal
     bundles mean no smoke output can change, so the smoke bytediff is not
     needed; journal that. If any bundle differs, run the queue rules' smoke
     bytediff: any changed output is stop 5.
5. <a id="gate-6"></a>**Gate 6 (targeted survey).** No corpus id can reach the
   change: docs, tests and comments only, and gate 5's equal bundles are the
   evidence. Journal that.
6. Remove `$TMPDIR/base386` (`git worktree remove --force`).
7. Add one row to `plans/decision-journal.md`: the three errors and their
   mechanism (docs written before the `undefined`/`Uint8Array` API changes,
   with no check on signature blocks), the two further errors the check
   found, the four checks, the fence-mirror approach, the follow-up issues,
   and the gates.
8. `.agent-notes/issue-386.md`: the translation-lint fence rule (it compares
   with the current English page even when the page is stale), and the
   mirror tool's use. Add anything else novel.
9. Comment on #386 with the result, the four test files, and the follow-up
   issue numbers. Do not close it.
10. Update the README's batch table and add a Summary section. Squash as the
    README's "Finish" says: tag `issue-386/pre-squash`, `git reset --soft
    <base>`, one `docs(api): …` commit with `Refs: #386`.

## Write-set

`plans/issue-386-api-docs/decision-journal.md`,
`plans/issue-386-api-docs/README.md` (batch status, Summary),
`plans/decision-journal.md` (one row), and `.agent-notes/issue-386.md`.

## Acceptance criteria

- Given the squashed head, when `git log --oneline <base>..` runs, then it
  shows exactly one commit, with footer `Refs: #386`.
- Given base and head bundles, when their sha256 are compared, then all three
  are equal.
- Given the two follow-up issues, when listed, then each has the labels above,
  and its number is in the #386 comment and in the commit body.

**Observability:** N/A — no new observable operations.
**Rollback:** Reversible (the tag keeps the per-task history).
