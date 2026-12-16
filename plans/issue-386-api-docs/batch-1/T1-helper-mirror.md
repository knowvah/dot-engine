<!-- SPDX-License-Identifier: EPL-2.0 -->

# T1: shared helper, fence mirror, base worktree

## Context

Decisions [AD-1](../decisions.md#ad-1-export-coverage-is-derived-from-the-compiler-not-from-a-hand-list),
[AD-2](../decisions.md#ad-2-signature-check-mutual-assignability-in-ambient-namespaces),
[AD-3](../decisions.md#ad-3-samples-type-check-as-modules-with-prose-markers-for-exceptions)
and [AD-5](../decisions.md#ad-5-locale-pages-mirror-fences-only). The planning
prototypes in [../harness/](../harness/) show each technique working. Their
paths are the planner's, so rewrite them rather than run them.

## Task

1. Commit this brief directory: `docs(mission): add issue-386 brief`.
2. Create `test/helpers/api-docs.ts` (SPDX line, a header naming #386):
   - `ENTRIES`: the three specifiers with their `src/` entry files.
   - `docFences(root, relPath)`: the fences of one page, as
     `{ file, line, info, body, marker }`. `line` is the 1-based line of the
     opening fence. `marker` is the parsed `<!-- ts-check: prelude|skip … -->`
     on the nearest non-blank line above the fence, or `null`. Reuse
     `openFence`/`closesFence`/`scanFences` from `test/helpers/docs.ts`. If
     line numbers need it, add an optional `line` field to `Fence` there. That
     is additive only: the existing tests must still pass unchanged.
   - `publicExports(root)`: `{ entry, name, kind: 'value' | 'type' }[]` from
     `ts.createProgram` over the three entries and
     `checker.getExportsOfModule`. A name is a value if its (aliased) symbol
     has a value flag.
   - `compileVirtual(root, files: Record<string, string>)`: a
     `ts.createCompilerHost` overlay that serves the virtual files. It uses
     AD-3's options plus `paths` for the three specifiers and
     `allowImportingTsExtensions`, and returns the pre-emit diagnostics as
     `{ file, line, code, message }[]`, all in memory.
   - `import ts from 'typescript'` (no file in the repo imports it yet;
     `tsconfig.json` has `esModuleInterop`). It is already a devDependency,
     so no new dependency.
3. Write `plans/issue-386-api-docs/harness/mirror-fences.mjs` (AD-5). Usage:
   `node …/mirror-fences.mjs <base-sha> [english-page …]`. With no pages,
   every English guide page whose fences differ from the base. It reads base
   versions with `git show <base>:<path>` and locale prefixes from
   `docs-site/.vitepress/locales/*.ts`. It rewrites `docs-site/<prefix>/<page>`
   from the base locale page and prints one line per file written. It ends
   with a self-check: the prose of each written page (fences removed,
   whitespace collapsed) equals its base prose. It exits non-zero when the
   self-check fails.
4. Base worktree for red runs: `git worktree add --detach "$TMPDIR/base386"
   <base>`, symlink `node_modules` (as `.agent-notes/issue-145.md`
   describes), then run `npm run parser:regen` there. Each later check is run
   red there by copying the new test file and `test/helpers/api-docs.ts`
   (plus `docs.ts` if T1 changed it) into the worktree and running `npx
   vitest run <file>` inside it. Remove the worktree in T8.
5. Mirror-tool smoke test: run it with no English change. It must write
   nothing, and `git status --short` must be clean. Journal it.
6. Gates 1 and 2. Commit `test(T1): add the api-docs helper`.

## Write-set

`plans/issue-386-api-docs/**` (the brief commit, plus `harness/mirror-fences.mjs`),
`test/helpers/api-docs.ts` (create), `test/helpers/docs.ts` (optional, an
additive `line` field only).

## Read-set

`test/helpers/docs.ts:30-125` (fence scanning), `test/docs/translation-lint.test.ts:1-68`,
`docs-site/.vitepress/README.md` (locale layout), `../harness/*`.

## Interface contracts

Consumed by T2, T4, T5 and T7: `docFences`, `publicExports` and
`compileVirtual`, with the shapes above. Consumed by T2–T5: `mirror-fences.mjs
<base>`, which is idempotent.

## Acceptance criteria

- Given the base tree, when `publicExports(root)` runs, then it returns 75
  distinct names (planning's count) across the three entries.
- Given no English edit, when `mirror-fences.mjs <base>` runs, then no file
  changes.
- Given `typecheck` and `npm test`, when run, then both pass with the same
  counts as the baseline (helpers add no tests).

## Quality bar

Strict TS, no `any`. Gates 1 and 2 green.

**Observability:** N/A — no new observable operations.
**Rollback:** Reversible (revert the commit).
