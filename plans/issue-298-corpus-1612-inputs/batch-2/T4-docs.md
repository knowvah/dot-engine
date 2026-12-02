# T4: record the admitted ids in `docs/known-divergences.md`

## Context

Decision: [AD-5](../decisions.md#ad-5-update-the-english-docsknown-divergencesmd-not-its-translations).
ADR-0004 decision 5 lists every render-skip row in this page and on #299;
decision 6 lists every failure 16.1.2 causes on its port issue and under
"Pending 16.1.2 ports". At planning (line numbers drift):

- `:1424-1430`: the pending-ports table (#303, #299, #300, #301, #302).
- `:1432-1434`: "The seven inputs 16.1.2 adds (…) are quarantined as
  `pending-input` and are not walked until #298 admits them."
- `:1436-…`: "16.1.2 render skip (pending #299)", with "`dot` survey, 34 ids"
  and a first-error table.

## Task

1. Replace the `:1432-1434` paragraph: #298 admitted `2745`, `2762`, `2762_1`,
   `2764`, `2764_1`, `2870_3`; `2760` is quarantined because native 16.1.2 still
   segfaults on it (upstream `xfail`); and #298 admitted the formerly
   `oracle-crash` inputs `2746`, `2761`, `2761_1` and the three sibling-root
   `structs`/`record` inputs, which no longer crash and are render skips.
2. Pending-ports rows, from T2's classification: #300 (`2870_3`: native 16.1.2
   renders, the port throws at `<site>`); #302 (replace "the quarantined input
   `2746`…" with its admitted state and T2's result); any other issue T2 assigned
   a throw to; #299's id count to match step 3.
3. Render-skip section: add each admitted render-skip id to the first-error
   table under T2's first error (new row if the error is new), update "34 survey
   ids" and any count the section repeats. Say in one line that these rows enter
   the survey at the maintainer's pre-merge run (AD-4).
4. Leave the 23 `docs-site/*/divergences.md` locale pages and every `sourceHash`
   alone (#311). Run `npx vitest run test/docs` to confirm.

## Write-set

`docs/known-divergences.md` (the three places above only).

## Read-set

`docs/known-divergences.md:1410-1500`, this plan's `classification.md`,
`gh issue view 299` (the ruling comment).

## Interface contracts

Input from T2: `{ id, firstError }` per render-skip id and
`{ id, issue, portSite }` per port-throw id, in `classification.md`.

## Acceptance criteria

- Given the edited page, when searched for `pending-input`, then no sentence
  says an input is still waiting on #298.
- Given each admitted render-skip id, when the render-skip table is read, then
  the id appears under the first error T2 recorded, and the stated count equals
  the number of ids listed.
- Given `2870_3`, when the pending-ports table is read, then #300's row names it.
- Given the edit, when `npx vitest run test/docs` runs, then it passes with no
  locale page changed.

## Quality bar

Commit `docs(T4): record graphviz 16.1.2's admitted inputs`. Match the page's
voice: short declarative sentences, ids in backticks, issue links in the
page's existing `[#N](https://github.com/knowvah/dot-engine/issues/N)` form.

**Observability:** N/A — no new observable operations.
**Rollback:** Reversible (revert the commit).
