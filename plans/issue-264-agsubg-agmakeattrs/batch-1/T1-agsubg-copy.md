<!-- SPDX-License-Identifier: EPL-2.0 -->

# T1: `agsubg` copies the parent's graph attributes

**Agent:** inline. **Depends on:** none.
**Commit:** `fix(cgraph): copy the parent's graph attributes in agsubg`

## Context

C (`~/git/sseely/graphviz-carried-1613`, read-only): `lib/cgraph/subg.c:30-68`
(`localsubg`, `agsubg`), `graph.c:68-92` (`agopen1`), `attr.c:165-188` (`agmakeattrs`),
`attr.c:379-388` (`agraphattr_init`), `attr.c:497-519` (`agxset_`), `lib/pack/ccomps.c:projectG`.

The port's `agsubg` (`src/model/cgraph-ops.ts:196-211`) makes a `Graph` with empty `attrs`.
The parser does the copy itself (`src/parser/builder.ts:262` through
`src/parser/graph-attr-syms.ts:146-189`), so DOT text inherits and builder graphs do not.

## Write-set

| File | Change |
|---|---|
| `src/model/cgraph-ops.ts` | add `effectiveGraphDefaults`, `seedGraphAttrs`, `agmakeattrs` (moved, AD-1); `agsubg` calls `agmakeattrs` on create |
| `src/parser/graph-attr-syms.ts` | drop the moved code; rename the body wrapper; it calls the moved pieces |
| `src/parser/builder.ts` | line 15 import and line 262 call: the renamed wrapper |
| `src/api/builder.ts` | `addSubgraph` attrs, `setAttr`, `setHtmlAttr` on a graph call `agxsetGraph` (AD-3); JSDoc on `GvGraphBuilder.addSubgraph` and `getAttr` says a new subgraph copies the values its parent holds then (and that a later parent change reaches only subgraphs made later) |
| `src/layout/dot/pack-components.ts` | `projectOne`: `proj.seededAttrs = undefined` after the `agcopyattr` copy (AD-4) |
| `src/model/cgraph-ops.test.ts` | new `agsubg` cases (below) |
| `src/layout/dot/pack-components.branch.test.ts` | one case: a projection has no seeded keys |
| `src/api/agsubg-inherit.test.ts` | new: the probes and the C order case against native |
| `src/api/__fixtures__/agsubg-264-*.native-16.1.3.{svg,dot}` | new, captured |
| `src/api/__fixtures__/agsafeset-order.native-16.1.3.txt` | copy of `harness/agsafeset-order.native-16.1.3.txt` |

## Read-set

`src/model/graph.ts:110-150` (the four provenance fields), `src/model/cgraph-ops.ts:270-312`,
`src/parser/graph-attr-syms.ts` (all), `src/parser/builder.ts:230-265`, `src/api/builder.ts:220-310`,
`src/api/builder.test.ts:345-380` (`dot-v05-builder`: must stay green unchanged),
`src/layout/dot/pack-components.ts:98-125`, `src/layout/pack/sortv-unsigned.test.ts`
(fixture-test model: header saying how fixtures were made, `comparable()`),
`harness/probes.ts`, `harness/order.ts`. Decisions AD-1 to AD-5 in `../decisions.md`.

## Task

1. **Fixtures.** For each `probes.ts` case (`label-before`, `cluster-attr`, `rank-same`,
   `nested-override`, `wrapper`, `newrank-fill`), capture native svg and dot of its DOT
   text with `ORACLE_DOT_BIN`, `GVBINDIR=ORACLE_GVBINDIR` (`test/corpus/oracle-paths.mjs`),
   as `src/api/__fixtures__/agsubg-264-<case>.native-16.1.3.<fmt>`. `newrank-fill` gets svg
   only (#308). Copy the order fixture. State in the test header how they were made.
2. **Red.** Write `agsubg-inherit.test.ts`: per case and format, the API build (the same
   calls as `probes.ts`) rendered with `render(b.graph, fmt, { engine: 'dot' })` equals the
   fixture (svg through the same generator-comment normalisation as `sortv-unsigned.test.ts`);
   the order case (the `order.ts` calls) prints the five `getAttr` lines and `-Tdot` text of
   the fixture. Write the `cgraph-ops.test.ts` cases and the projection case. Run them; the
   API cases except `nested-override` must fail on the base.
3. **Port** AD-1: move the code, `agsubg` seeds, the parser wrapper is renamed. Keep
   `@see lib/cgraph/attr.c:agmakeattrs` on the moved function and add
   `@see lib/cgraph/subg.c:localsubg` and `graph.c:agopen1` on `agsubg`.
4. AD-3 in the builder; AD-4 in `projectOne`. Leave `_new_rank` and `xxx` (AD-5).
5. Green, then `npm run typecheck`.

`cgraph-ops.test.ts` cases (each asserts `attrs` and `seededAttrs`):
- a new subgraph of a root with `label=R`, `rank=same` holds both, both seeded;
- `agsubg` on an existing name returns it with its values unchanged after the parent changed;
- a grandchild made after the parent was set with `agxsetGraph` sees the newer value, the
  child keeps the old one (the C order case);
- a parent's pinned key copies its pinned value (`pinnedAttrs`), not the root's newer one;
- a root with no graph attributes gives a subgraph with no `seededAttrs`.

## Acceptance criteria

- Given each probe built through the builder, when rendered to svg and dot, then the output
  equals native's for the same DOT text (svg only for `newrank-fill`).
- Given the order sequence, when each `getAttr` is read and the graph is rendered `-Tdot`,
  then the text equals `agsafeset-order.native-16.1.3.txt`.
- Given a subgraph created by `agsubg` under a parent with graph attributes, then its `attrs`
  hold the parent's effective values and `seededAttrs` names exactly those keys.
- Given a cluster projection made by `projectOne`, then its `attrs` equal the original's and
  `seededAttrs` is undefined.
- Given any DOT text, then the parser's output is unchanged (the existing suites, goldens and
  smoke bytediff in T3).

## Quality bar

Red first. `npm run typecheck` and `npx vitest run src/model src/parser src/api src/layout/dot`
green. Every moved or new function keeps or gets its `@see`. SPDX header on new files. The
complexity hook's limits (30 NLOC, CCN 10) hold for `effectiveGraphDefaults` as it is today.

## Observability

N/A: no new observable operations.

## Rollback

Reversible: revert the commit.
