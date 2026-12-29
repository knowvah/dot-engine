<!-- SPDX-License-Identifier: EPL-2.0 -->
# T14a — test: catch features that are added or removed without their docs

Asked for by the user on 2026-12-29, and approved before it was built.

## Task

A test that fails when the code and the docs do not have the same features. The
docs follow the code, so its messages say: make sure that the change was meant,
then change the docs.

- **Added:** names that the code has and the catalog lacks. Attributes come from a
  scan of the lookups in `src/`, HTML names and styles from their tables, syntax
  from the rules in `dot.pegjs`.
- **Removed:** names that have left those tables, and features whose graph in the
  catalog looks the same without them. The message lists what is left to remove.
- **Later:** `docsTask`, the number of an issue, in a catalog entry. The feature may
  then be merged before its page is written.
- **Text:** a page sets only attributes that exist, and links only to headings that
  exist.
- A rule in `CLAUDE.md`, and what to do in `docs-site/.vitepress/README.md`.

It runs in `npm test`, so in the required `ci` check. No workflow changes.

T14b (approved drawings, tested claims, `docs:accept`, a list of open docs tasks)
is proposed, and not approved yet.

## Write-set

- `test/docs/feature-changes.test.ts`, `test/helpers/{feature-changes,feature-sources}.ts`
- `test/docs/{catalog,catalog-coverage}.test.ts`,
  `test/helpers/{docs-samples,without-feature}.ts`
- `docs-site/.vitepress/catalog/{schema.ts,*.json}`, `docs-site/.vitepress/README.md`
- `CLAUDE.md`, `plans/graphviz-docs/`

## Not seen

An attribute whose name is put together in the code or kept in a constant (such as
`headURL`), and new escapes, ports, types and record fields. Also the removal of an
attribute that changes nothing visible and whose name has other uses, such as `id`.
The rule in `CLAUDE.md` covers those.

## Acceptance criteria

- Given an attribute that is new in `src/`, then the test names it, its line, and
  the two ways to go on.
- Given a style that has left the code, then the test lists its entry and mentions.
- Given a feature with a `docsTask`, then its missing entry is accepted.

## Commit

`test(docs): catch features added or removed without their docs`
