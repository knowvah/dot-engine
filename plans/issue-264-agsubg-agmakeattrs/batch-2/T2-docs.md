<!-- SPDX-License-Identifier: EPL-2.0 -->

# T2: the builder guide says what a subgraph inherits

**Agent:** inline. **Depends on:** T1.
**Commit:** `docs(guide): say what a new subgraph inherits from its parent`

## Write-set

| File | Change |
|---|---|
| `docs-site/guide/build-a-graph.md` | the `## Subgraphs` section (lines 60-77): one paragraph and one example |
| `decision-journal.md` (mission) | the T2 row |

English only (decisions AD-7): the locale pages get the stale banner from the i18n hash.

## Read-set

`docs-site/guide/build-a-graph.md:1-90`, decisions AD-3 and AD-7, `harness/order.ts`.

## Task

Add after the existing example, in the guide's register (short sentences, no claims beyond
the tests):

- A new subgraph starts with the graph attributes its parent holds at that moment, as
  graphviz's `agsubg` does: a cluster added under a root with `label` shows that label too.
  Give it `label: ''` (or any other value) to stop that.
- Setting an attribute on the parent later changes neither existing subgraphs nor their
  values, but a subgraph made after the change sees it (the `order.ts` sequence, shortened).
- `getAttr` on the subgraph returns the inherited value.

Each example value must be one T1's tests pin.

## Acceptance criteria

- Given the guide, when a reader follows the example, then the output it describes is the
  one `src/api/agsubg-inherit.test.ts` asserts.
- Given `npx vitest run test/docs`, then it passes.

## Observability

N/A.

## Rollback

Reversible: revert the commit.
