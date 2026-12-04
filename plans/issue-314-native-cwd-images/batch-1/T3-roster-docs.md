# T3: move the five #314 ids out of the render skip

**Agent:** inline. **Depends on:** none.
**Commit:** `docs(divergences): move the five image ids out of the render skip`.

## Context

`1879`, `2619`, `2821_0`, `2821_1` and `2821_2` are counted among graphviz
16.1.2's render-skip ids (`docs/known-divergences.md#render-skip-16-1-2`,
image row at `:1542`, explanation at `:1555-1557`). They fail only because
native could not find their images. After T1, native renders them, and the
maintainer's next full survey moves their `parity.json` rows from
`oracle-error` to a real verdict (planning expects `conformant`). The test that
binds the roster to the registries
(`test/corpus/known-divergences-examples.test.ts:98-270`) must hold before
that survey and after it (AD-5).

## Task

1. **Test.** Remove the five from `RENDER_SKIP_SURVEYED` and add
   `HARNESS_IMAGE_IDS` (comment: #314; native ran from the repository root and
   did not find their images). Add one case: every such id has `parity.json`
   verdict `oracle-error` (committed before the maintainer's survey) or
   `conformant` (after it), and any other verdict fails, naming the id and the
   verdict. Add a second case: the render-skip section does not list them in
   its tables, and it names #314 and each of the five ids in prose. Keep the
   existing cases. They now check the smaller roster: 29 surveyed, 36 dot.
2. **Doc** (`docs/known-divergences.md`, render-skip section and the sentences
   that cite these ids):
   - the image row keeps `2619_1`, `2619_2` only;
   - the counts follow the roster (`**\`dot\` survey, 36 ids**`,
     `29 were in the survey at 16.1.1`), as the existing test requires;
   - replace `:1555-1557` with a short paragraph. The five were listed here
     until #314: the harness ran native from the repository root, where their
     images are not found. Native now runs from the corpus root and the port
     workers size images as native does. Their `parity.json` rows stay
     `oracle-error` until the next full survey;
   - the "Every other walk" paragraph (`:1559-1566`) lists `1879` and `2619`
     among ids no longer walked, and `:215-218` says `1879` is no longer walked
     because of the render skip. Correct both: these ids rejoin the walks when
     the survey re-runs. Recount "18 were in that set" against the new roster
     and journal the arithmetic;
   - historical measurements ("the 18 render-skip ids left" at `:221`) may stay
     as history (push-forward); journal the choice.
3. Grep the doc for every other mention of the five ids and of #314 or #226,
   and make each consistent. Leave `docs-site/<locale>/` alone.

## Write-set

`test/corpus/known-divergences-examples.test.ts`, `docs/known-divergences.md`.

## Read-set

`test/corpus/known-divergences-examples.test.ts:1-120,180-270`,
`docs/known-divergences.md:200-235` and the render-skip section (find it by its
`render-skip-16-1-2` anchor), [decisions.md#ad-5](../decisions.md).

## Acceptance criteria

- Given the committed `parity.json` (five rows `oracle-error`), when
  `npx vitest run test/corpus/known-divergences-examples.test.ts` runs, then
  every case passes.
- Given a copy of `parity.json` in which the five rows are `conformant`,
  when the new case's predicate runs against it (a unit-level check in the
  same test file over an inline fixture), then it passes. Given `diverged`, it
  fails and names the id.
- Given the doc, when the roster-size case runs, then the counts 36 and 29 are
  found and the tables list exactly the 36 + 5 engine ids.

## Quality bar

Gate 4 green. The doc states only facts the committed data or planning
measured.

**Observability:** N/A, no new observable operations.
**Rollback:** Reversible (revert).
