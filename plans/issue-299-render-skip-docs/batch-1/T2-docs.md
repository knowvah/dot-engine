# T2: the docs entry (ruling step 1)

**Agent:** inline. **Writes:** `docs/known-divergences.md`,
`docs/adr/0004-graphviz-16.1.2-oracle.md`,
`test/corpus/known-divergences-examples.test.ts` (one case).
**Depends on:** T1 (same test file). **Commit:**
`docs(divergences): record the 16.1.2 render skip as not ported`.

## Context

The ruling (issue #299, maintainer): not ported; the port keeps libgvc's
behaviour. Facts to cite, all re-checked at planning
([harness/planning.md](../harness/planning.md)):

- 16.1.2 `19b33b581` changed only `cmd/dot/dot.c:main`: after `gvLayoutJobs`,
  `agreseterrors()`; render only when it returns 0 (`dot.c:71-77`).
- No function under `lib/` calls `agreseterrors` (defined
  `lib/cgraph/agerror.c:185`); its callers are `cmd/dot/dot.c:71,75` and the
  GUI `cmd/gvedit/csettings.cpp:405`. Write "no library function calls it",
  not "dot.c is the sole caller" (gvedit is a second program).
- libgvc's `gvLayout` + `gvRender` still render after a layout error. The port
  is a library, so it equals libgvc.
- The probe table (copy the numbers from planning, re-run
  [harness/port.mts](../harness/port.mts) and the native line first; stop 3 if
  they differ).

## Task

In `docs/known-divergences.md` (sections at base: `## 16.1.2 ports` line 1419,
`## 16.1.2 render skip (pending #299)` line 1468, `## Intentionally not ported
(non-goals)` line 1762):

1. Retitle to `## 16.1.2 render skip (not ported, #299) {#render-skip-16-1-2}`
   (anchor unchanged).
2. Replace the paragraph "Whether the port follows is #299, which waits on a
   maintainer ruling; until then nothing in the library changes for it." with
   the ruling: on a layout error (`agerr` at error level) native `dot` 16.1.2
   writes nothing and exits 1; the port renders the drawing and reports the
   error through `console.error`, or to a handler set with `agseterrf`, as
   libgvc's `gvLayout` + `gvRender` do. Then the mechanism bullets above and
   the probe table. Keep the "except two that #298 admitted … throws" sentence:
   those throws are port defects (#235), and #302 now reports `2746`'s errors.
3. Keep the roster tables and the "every other walk", engine and goldens
   paragraphs. They stay accurate: the rows are oracle errors, not divergences.
4. In `## 16.1.2 ports`, replace "The render skip remains open work on its
   issue:" and the one-row table after it with a sentence that the render skip
   is not ported (link the section). Keep "Neither is an accepted delta".
5. Add one non-goals bullet, shaped like "Multi-graph input": **Skipping the
   render after a layout error** (graphviz 16.1.2's `dot` command), two to four
   lines, linking `#render-skip-16-1-2`.
6. Grep the file for `pending #299`, `waits on`, `open work` near #299, and fix
   any other sentence that still says the ruling is pending.

In `docs/adr/0004-graphviz-16.1.2-oracle.md` point 5, append
`Outcome (#299, <execution date>): not ported. …` in the form of point 4's
Outcome line (one to three lines; the decision text above stays).

In `test/corpus/known-divergences-examples.test.ts`, add a case to T1's
`describe`: the section heading contains `not ported` and the section contains
no `waits on a maintainer ruling`. Write it first and see it fail on the
unchanged doc (red), then make the doc edits (green).

## Acceptance

- Given the edited doc, when T1's and T2's cases run, then all pass.
- Given the doc, when grepped for `pending #299` or `waits on a maintainer
  ruling`, then neither occurs (`docs/known-divergences.md`, ADR-0004).
- Given the docs site build inputs, when `#render-skip-16-1-2` is followed from
  A4's banner and the engine-count note, then it lands on the retitled section.
- Given `npx vitest run test/docs`, then it stays green (locale staleness is
  reported, not failed; #311).

## Bounds

- No `src/`, registry, `PARITY-*.md` or `docs-site/` edit (AD-4, AD-5).
- Comment on #311 (one or two lines): the #299 entry changes
  `docs/known-divergences.md` again, so the locale pages pick it up with that
  issue's re-hash. Do not open an issue for it.
- Prose style: match the surrounding doc (short declarative sentences, issue
  links in full `https://github.com/knowvah/dot-engine/issues/N` form).
- Observability: N/A, no new observable operations. Rollback: Reversible.
