# T3: graph dictionary and `irrelevant_subgraph`

## Context

What a graph prints is decided in six places today: `graphInputParts`,
`eagerEmptyParts`, `echoGraphAttr`, `writeDictSkips` (from the open-time
snapshot), `rootLdraw`/`clusterLdraw`, and `clusterAttrs`.
`irrelevantSubgraph` compares only the block's own attributes and treats `bb`
as yes or no. Children #260, #262, #293, #294, #305 and #315 are the gaps
between them.

## Task

1. In `write-back.ts`, one pure function gives the values the layout and the
   xdot writer store on a graph: `bb` for the root and the `GD_clust` tree;
   `lp`, `lwidth`, `lheight` when the label has text; under xdot the draw
   strings and, on the graph being written, `xdotversion`. `recAttachBb`,
   `attachRootDraws` and `attachClusterDraws` set exactly these, and take the
   key out of `seededAttrs` as `agxset_` makes a local symbol.
   - `_draw_` is stored, empty too, only on clusters this render ran for.
   - `_ldraw_` is stored, empty too, only where a label exists.
2. New `src/render/dot/graph-dict.ts`: the record value, whether a graph
   holds a local symbol (`hasLocalGraphSym` or a stored value), the symbol it
   would inherit, and `write_dict`'s skip rule. `print` is a root property.
3. `writeDicts` uses it for the `graph` statement of the root, clusters and
   plain subgraphs alike. Delete the six helpers above, and
   `Graph.firstGraphDecl` with its writer in the parser.
4. `irrelevantSubgraph`: anonymous, all record **texts** equal to the
   parent's (stored values included, html marker ignored), no node or edge
   defaults of its own. Drop `hasBb` and the `inClusterTree` test.
5. `localGraphAttrs` (`src/model/cgraph-ops.ts`) keeps a seeded key that is
   also pinned: it has a symbol. Check its json and `xdot-public` callers.

## Write-set

`src/render/dot/graph-dict.ts` (new), `src/render/dot/agwrite.ts`, `attrs.ts`,
`write-back.ts`, `src/model/cgraph-ops.ts`, `src/model/graph.ts`,
`src/parser/graph-attr-syms.ts` (the `firstGraphDecl` line), their tests,
`src/render/dot/graph-dict.test.ts` (new).

## Read-set

[../decisions.md](../decisions.md) AD-1 to AD-3; `lib/cgraph/write.c:268-328`,
`:392-430`; `lib/cgraph/attr.c:232-255`, `:497-519`;
`lib/common/output.c:229-252`; `plugin/core/gvrender_core_dot.c:280-292`,
`:427-448`; `.agent-notes/issue-196.md`.

## Interface input

`DictEntry` (T1); `printGraphAttrs` and `hasLocalGraphSym` (T2).

## Acceptance (Given/When/Then)

- Given c262-1 to c262-4, c262-html, x25, y09 and z02, then a pinned subgraph
  prints the value it held (#262).
- Given c293-*, x22 and x27, then an inherited draw string is not printed as
  the cluster's own, and an own empty `_draw_` is (#293).
- Given c294-1, -2 and -3, then only a root value from the root's own body
  hides a subgraph's empty one (#294).
- Given c305-*, x13, y07 and y12, then a pinned computed key prints empty
  (#305; y12 keeps 2 xdot lines).
- Given c260-*, y08, z01 and `clustlabel` under circo, twopi and sfdp, then
  the anonymous block is written or left out as native does (#260, #315).
- Given the two-render tests (`stored-draws.test.ts`, `cluster-ldraw.test.ts`),
  then they pass with their native references unchanged.

A test per branch of `write_dict`'s skip and of `irrelevant_subgraph`, with
native text as the expected value. Tests of deleted helpers move to the new
module; drop one only if its case cannot come from a parsed graph.

Quality bar: TDD; typecheck and render tests green; `agwrite.ts` shrinks.
Observability: N/A, no new observable operations. Rollback: reversible.
Commit: `fix(T3): decide graph attributes by write_dict's symbol rules`.
