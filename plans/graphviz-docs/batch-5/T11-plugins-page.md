<!-- SPDX-License-Identifier: EPL-2.0 -->
# T11 (#481) — docs: add a page that helps readers choose a dot-engine plugin

## Task

Add a page that sends readers to the right plugin from [dot-plugins](https://github.com/knowvah/dot-plugins): VitePress, Docusaurus, Eleventy, any markdown-it host, React, VS Code, the framework-neutral web component, and dot-explorer for large graphs.

It answers "I use X, what do I install?", shows the shortest working setup for each, and links to that plugin's documentation. Until the dot-plugins site exists the links go to the package READMEs.

## Notes for the executor

Keep setup to one fence a plugin; options live on the plugin site. Check package names and versions on npm on the day of writing.

## Write-set

- `docs-site/docs/plugins.md`
- `docs-site/.vitepress/i18n.ts (one sidebar entry)`

## Read-set

- package READMEs on dot-plugins origin/main
- docs-site/guide/{browser,overview}.md

Needs: T5 (#475). Decisions: [decisions.md](../decisions.md).

## Acceptance criteria

- Given each package in the dot-plugins README table, then the page lists it.
- Given each link, then it resolves.

Done when:

- Every published plugin is listed with what it is for, how to install it and a link.
- The page says when to use the library directly instead.
- JetBrains is listed only once it is published.

## Quality bar, observability, rollback

Gates in [README.md](../README.md#quality-gates). Observability: N/A, no new
observable operations. Rollback: reversible, by reverting the commit.

## Commit

`docs(site): add a page for choosing a plugin`
