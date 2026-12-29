<!-- SPDX-License-Identifier: EPL-2.0 -->
# T4 (#473) — docs: add small live samples, editor on the left and render on the right

## Task

Add a small live sample for documentation pages. A ` ```dot sample ` code block becomes an editor on the left and the drawing on the right, rendered in the browser by dot-engine as the reader types.

- `engine=<name>` picks the layout engine: ` ```dot sample engine=neato `
- a reset button brings back the original text
- a bad graph shows the error message and keeps the last good drawing
- it starts when scrolled into view, so a page with a dozen samples opens fast
- on a phone the drawing goes below the editor
- it does not use dot-explorer; samples are small
- without JavaScript the reader sees the DOT text

## Notes for the executor

Move the highlight overlay, debounce and render state out of `Playground.vue` into `use-dot-editor.ts` and use it in both components; do not copy it. `ExploreOverlay` stays imported by the playground only.

Output interface (consumed by T5–T13): fence info string `dot sample [engine=<EngineName>]`; `parseSampleInfo(info: string): { engine: string } | null` from `sample-fence.ts`, `null` for a block that is not a sample. An unknown engine fails the build.

The fence body must reach the component escaped (it may contain `</script>`, quotes and HTML-like labels). Create the Shiki highlighter once a page, not once a sample.

Write the tests for `parseSampleInfo` and the markdown rule first. The lint already compares whole fences, so translations cannot change a sample.

## Write-set

- `docs-site/.vitepress/theme/{DotSample.vue,use-dot-editor.ts,Playground.vue,index.ts,strings.ts}`
- `docs-site/.vitepress/sample-fence.ts`
- `docs-site/.vitepress/config.ts`
- `docs-site/.vitepress/locales/*.ts (new strings)`
- `test/docs/sample-fence.test.ts`
- `test/docs/playground-strings.test.ts`

## Read-set

- docs-site/.vitepress/theme/Playground.vue
- test/helpers/docs.ts (scanFences)

Needs: nothing. Decisions: [decisions.md](../decisions.md).

## Acceptance criteria

- Given ` ```dot sample engine=circo `, then `parseSampleInfo` returns `{ engine: 'circo' }`; given ` ```dot `, then null.
- Given `engine=bogus`, then the build fails and names the page.
- Given a body with `</script>` and `<b>`, then the editor shows it exactly.
- Given the built client chunk of `DotSample`, then it has no `dot-explorer` import.

Done when:

- Plain ` ```dot ` blocks still show as highlighted source only.
- Typing redraws; reset restores; an error leaves the last drawing visible.
- No sample code imports dot-explorer or the playground's Explore overlay.
- The editor and drawing have labels for screen readers and work by keyboard.
- The playground behaves as before.
- Labels come from the language files, in all 24 languages.

## Quality bar, observability, rollback

Gates in [README.md](../README.md#quality-gates). Observability: N/A, no new
observable operations. Rollback: reversible, by reverting the commit.

## Commit

`docs(site): add live dot samples to documentation pages`
