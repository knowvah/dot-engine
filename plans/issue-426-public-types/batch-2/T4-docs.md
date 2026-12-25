<!-- SPDX-License-Identifier: EPL-2.0 -->

# T4: document the types, the edge contract and the compatibility rule

## Task

Prose and tables only: add, change or remove no fence
([AD-7](../decisions.md#ad-7-docs-change-in-prose-and-tables-only)).

1. `docs-site/guide/types.md`: name each of the 48 in a code span, with one line
   on what it is, near the type that uses it and with its entry
   ([AD-1](../decisions.md#ad-1-where-each-of-the-48-is-exported)).
   - After `Graph`: the 26 model types. Replace "The types of the attribute maps
     … are not exported". Say that the engine records (`NodeAlgData` and below)
     hold one engine's working state, and that `readGraph` and `getLayout` stay the
     way to read a graph and its geometry.
   - `Xdot*` payloads: `XdotPoint`, `XdotAlign`, `XdotColorStop`.
   - `GvcContext` types: `RenderJob`, `ObjState`, `TextlabelT`, `TextSpan`,
     `GVColor`, `DebugRecord`; and the six enums as a table with every member and
     its number, marked as values that can be imported.
   - Errors: the five `*Expectation` types with their fields, `ClassParts`,
     `ClassRange`.
2. `types.md:544`, the `RendererPlugin` paragraph: the plugin draws the spline and
   arrowheads itself, in `beginEdge`; the library then sends the labels through
   `textspan`, `mapLabel`, `attachmentPolyline` and the anchor methods; then calls
   `endEdge`. Say which release line this differs from: a renderer written for
   2.21 that draws labels itself must stop
   ([AD-4](../decisions.md#ad-4-the-contract-change-ships-as-feat)). Keep the
   sentence on unescaped strings.
3. `types.md`: a short section "Compatibility of the types" with rulings 2 and 5
   ([AD-8](../decisions.md#ad-8-where-the-compatibility-rule-is-written)). Link to
   it from `api.md`'s `GvcContext` entry.
4. `api.md` `GvcContext` entry: `RenderJob` and the enums can be imported too.
5. `README.md:24-26`: one sentence with the rule, linking to that section.
6. `docs/adr/0007-read-graph-api.md`: a new dated amendment at the end: the
   rulings of #426, what they export, that they close the "Open" item of the
   2026-12-22 amendment, and that they answer the "would freeze the port's
   internals" objection by accepting it: such a change now needs a major
   version. Do not edit earlier text.

## Read-set

`docs-site/guide/types.md:17-44,466-560,640-760`,
`docs-site/guide/api.md:285-328`, `README.md:18-36`,
`docs/adr/0007-read-graph-api.md:109-138`, T1 to T3's comments.

## Write-set

`docs-site/guide/api.md`, `docs-site/guide/types.md`, `README.md`,
`docs/adr/0007-read-graph-api.md`.

## Acceptance criteria

- Given the two guide pages, when each of the 48 names is searched as a whole word
  in code spans, then each is found with a description.
- Given the diff, when read, then no fence and no locale page changes, and the
  ADR's diff only adds lines.
- Given `npx vitest run test/docs`, when it runs, then it exits 0
  (`CHECKED_FENCES` unchanged: 17 and 34).

**Quality bar:** gates 1 and 2.
**Observability:** N/A — no new observable operations.
**Rollback:** Reversible.
**Commit:** `docs(T4): document the remaining public types`
