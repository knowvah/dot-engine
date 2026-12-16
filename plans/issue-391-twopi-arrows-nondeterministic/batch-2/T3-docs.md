<!-- SPDX-License-Identifier: EPL-2.0 -->

# T3: A1 states the ruling

## Context

`docs/known-divergences.md:128-176` (anchor `a1-twopi-arrows-family`) lists the
nine ids as accepted A1. It ends with "A ruling is asked in #391" (lines 171-176).
[AD-7](../decisions.md#ad-7-docs).

## Task

1. Rewrite the paragraph at lines 171-176 as the outcome. Native draws `Z->I` and
   `i->Z` in two or three ways from run to run, because GTS orders edges by
   allocation address (`lib/neatogen/delaunay.c:mkSurface`), so there is no single
   native drawing to equal. On the maintainer's ruling (#391, Option 1) all nine
   ids read `oracle-nondeterministic` on the twopi xdot track. Five are pinned in
   `test/corpus/oracle-nondeterministic.json` because the 4-draw probe often
   misses the variation; quote T1's measured histograms. The four others read it
   from the probe. Their `accepted-divergences-engines.json` entries stay, and the
   plain track's acceptance still inherits from them.
2. In the opening paragraph (lines 128-140), say that the nine ids are
   `oracle-nondeterministic` and point to the new paragraph. Do not delete the
   RCA prose: it still explains the drawings.
3. Keep the house style: short sentences, plain words, no new anchors. Do not touch
   `docs-site/*/divergences.md` (#311).

## Write-set

`docs/known-divergences.md` (the A1 twopi arrows section only).

## Read-set

`docs/known-divergences.md:71-200`, T1's histograms and T2's counts in the
mission journal.

## Acceptance criteria

- Given the section, when read, then it names all nine ids as
  `oracle-nondeterministic`, names the pin file and why it exists, and no longer
  says a ruling is pending.
- Given `npx vitest run test/docs`, then it passes (anchors and links resolve).

## Observability

N/A: docs only.

## Rollback

Reversible.

## Commit

`docs(T3): record the twopi arrows ruling in known-divergences a1`
