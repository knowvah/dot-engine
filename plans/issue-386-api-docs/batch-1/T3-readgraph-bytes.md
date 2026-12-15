<!-- SPDX-License-Identifier: EPL-2.0 -->

# T3: document `readGraph` and byte input

## Context

The README already documents both. `README.md:483-522` ("Reading a parsed
graph") covers `readGraph`: an example and the rules, with the signature at
`:467`. `README.md:523-555` ("Byte input") covers `parse(Uint8Array)` and
`encodeBytes`. ADR-0007 (`docs/adr/0007-read-graph-api.md`) gives the
rules: nodes are told apart by `index`, an attribute never set is absent,
the view is live, and `html: true` values are untrusted. The exact types are
in `src/api/read-graph.ts`. `encodeBytes` has its comment at
`src/index.ts:137-144`.

Wrong today:

- `api.md:342-343`: "use the builder, `getLayout`, or `getDrawOps` to read
  state".
- `types.md:19-22`: "Pass it to `render`, `getLayout`, and `getDrawOps`".
- `overview.md:106-107`: the *build + inspect* door "read geometry off it".

`readGraph` is the way to read a parsed graph.

## Task

1. `api.md`, section `@knowvah/dot-engine/api`: add `### readGraph` with a
   signature fence, `function readGraph(g: Graph): GraphReader;`. The prose
   gives the four rules, the `ERR_INVALID_ARG_TYPE` throw, and links to the
   recipe and `types.md`. Fix the `Graph` paragraph at lines 342-343.
2. `api.md`, `parse` section: add the byte-input prose and add
   `encodeBytes(text: string): Uint8Array` to its fence (as README:407-410
   does). Add a note that the `Uint8Array` must come from the caller's realm.
3. `types.md`: add a section "Read a parsed graph (`readGraph`)" after
   "Build + inspect". It gets one fence each for `GraphReader`, `NodeView`,
   `EdgeView` and `AttributeView`, copied from `src/api/read-graph.ts`
   without comments, plus one prose line per member: index identity, absent
   versus `""`, `position()` y up in points or `null`, `htmlName` and `html`.
   Fix lines 19-22. Add a row to "Which type comes from which call".
4. `overview.md`: add a "which door?" row (read the nodes, edges and
   attributes of a DOT file without a layout: `@knowvah/dot-engine/api`,
   `readGraph(parse(dot))`), and fix the door prose at lines 106-107.
5. `recipes.md`: add a recipe that lists the nodes and edges of a DOT file
   without a layout, with a numbering that fits the page (for example
   "7b."). Its sample must compile under T5's check, so import what it uses.
   State the rules it shows: `index`, untrusted `html`.
6. Run `mirror-fences.mjs <base>`, then translation-lint. Gates 1 and 2.
   Commit `docs(T3): document readGraph and byte input`.

## Write-set

`docs-site/guide/{api,types,overview,recipes}.md`, plus the same four pages
under the 23 locale prefixes (fences only, by the tool).

## Read-set

`README.md:383-555`, `docs/adr/0007-read-graph-api.md:24-70`,
`src/api/read-graph.ts`, `src/index.ts:136-146`, and the page lines named
above.

## Acceptance criteria

- Given the head pages, when T4's export check runs, then `readGraph`,
  `GraphReader`, `NodeView`, `EdgeView`, `AttributeView` and `encodeBytes`
  are found.
- Given the head, when translation-lint runs, then it passes, and no locale
  page's prose or `sourceHash` differs from the base (the tool's self-check).
- Given the T2 signature test, when run on the head, then the new `readGraph`
  and `parse` fences pass.

**Observability:** N/A — no new observable operations.
**Rollback:** Reversible (revert the commit).
