# T4: record the admitted ids

## Context

Decision: [AD-5](../decisions.md#ad-5-english-docs-only-the-locale-pages-are-311s).
At planning (line numbers drift), `docs/known-divergences.md` says two things that
are false after T1:

- `:1555-1560`: "The seventh, `2760`, is quarantined as `oracle-crash` … its
  admission is left to [#357]".
- `:1592-1593`: "Graphviz 16.1.3 adds seven inputs. They are quarantined as
  `pending-input` until [#357] admits them."

The render-skip section (`:1595-…`) lists the `dot` command's skip (#299). `2750` is
not one (AD-1): its exit comes from the library.

## Task

1. Rewrite `:1555-1560` so that #357 admitted `2760`: the carried oracle renders
   it ([U2](#u2)), the port equals it on six formats, and pristine 16.1.3 still
   segfaults.
2. Replace `:1592-1593` with a short paragraph and, if needed, a small table from
   T2's `classification.md`. Include: the seven inputs admitted by #357; which
   ones are conformant on `dot`'s six formats; `2750` as a native exit in
   `lib/common/ns.c:x_cutval`, which the port mirrors (`Error: overflow when
   computing edge weight sum`, then a `RenderError`), so its survey row reads
   `oracle-error`; each divergence on another engine, with its issue; and that
   the rows enter the survey and the walks at the maintainer's pre-merge run
   (AD-4).
3. Do not add `2750` to the render-skip table. If the section's wording could
   make a reader expect every `oracle-error` row to be there, add one sentence
   pointing to the 16.1.3 paragraph.
4. Comment on #311: the two sentences each locale page now has wrong, with the
   English replacements' anchors. Comment on #399: `xdot_slash_span` is admitted,
   its `dot -Tdot` step equals native, and upstream's `neato -n1` step waits on
   #399.
5. `npx vitest run test/docs`. It must pass with no locale page changed.

## Write-set

`docs/known-divergences.md` (the two places above, and the step 3 sentence if
needed); comments on #311 and #399 through `gh`.

## Read-set

`docs/known-divergences.md:1530-1600`, this plan's `classification.md`,
`decisions.md` AD-1, AD-2, AD-5.

## Interface contracts

Input from T2 (`classification.md`): the class and issue of every (id, engine)
row, and `2750`'s `{ nativeError, cSite, portSite }`.

## Acceptance criteria

- Given the edited page, when searched for `#357` and `pending-input`, then no
  sentence says an input is still waiting on #357.
- Given every divergence row in `classification.md`, when the 16.1.3 paragraph
  is read, then that row's id, engine and issue appear in it.
- Given the edit, when `npx vitest run test/docs` runs, then it passes and
  `git diff --stat -- docs-site` is empty.

## Quality bar

Commit `docs(T4): record graphviz 16.1.3's admitted inputs`. Match the page's
voice: short declarative sentences, ids in backticks, and issue links in the
page's `[#N](https://github.com/knowvah/dot-engine/issues/N)` form.

**Observability:** N/A — no new observable operations.
**Rollback:** Reversible (revert the commit; the comments stay and must be
corrected by hand).
