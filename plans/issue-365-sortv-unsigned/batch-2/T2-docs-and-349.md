<!-- SPDX-License-Identifier: EPL-2.0 -->

# T2: docs and #349

**Agent:** inline. **Depends on:** T1.
**Commit:** `docs: record the unsigned sortv read`

## Write-set

| File | Change |
|---|---|
| `docs/known-divergences.md` | the 16.1.3 table row that names #359, #360, #361 and #365 (line 1590) |
| `plans/issue-365-sortv-unsigned/decision-journal.md` | the comment link of step 2 |

## Task

1. In that row, replace `` `pack` reads `sortv` as unsigned `` with the form the row uses
   for #359 and #361: `` `pack` reads `sortv` as unsigned (#365: ported; dot's
   components get a `sortv` only from a user `_cc_<n>` subgraph, which the port does not
   reuse yet, [#349](https://github.com/knowvah/dot-engine/issues/349)) ``. Leave the
   rest of the row unchanged, and do not edit the `docs-site/` translations (the
   earlier 16.1.3 missions did not).
2. Comment on #349 (open, `C: lib/pack/ccomps.c:cccomps`), as the queue rules' step 2
   says. One short comment:
   - `lib/pack/ccomps.c:cccomps` calls `agsubg(g, name, 1)` (`:470-471`), which returns a
     user's subgraph `_cc_<n>` with its attributes; `cccompsWithClusters`
     (`src/layout/dot/pack-components.ts:146-175`) always builds a new one, so the
     user's attributes never reach dot's components. `ccomps` and `pccomps` reuse it.
   - Probe: `digraph{pack=1;packmode="array_u";subgraph _cc_0{sortv="7"} a->b;c->d;e->f}`:
     native puts `a -> b` last, the port keeps it first.
   - Found by #365, whose dot read is ported and unit-tested only for this reason.

   Re-run the probe on the head bundle before posting.

## Acceptance criteria

- Given the docs row, when the maintainer reads it, then they see #365 ported and where
  dot's remaining gap is tracked.
- Given #349, then it carries the `_cc_<n>` symptom with a probe that reproduces on the head.
- Given `npx vitest run test/docs`, then it is green.

## Observability

N/A: no new observable operations.

## Rollback

Reversible: revert the commit; delete the comment if the claim turns out wrong.
