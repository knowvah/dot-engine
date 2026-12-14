# Decisions: issue #321

## Auto-confirmed (unattended)

Planned by `/plan-mission --unattended next` on 2026-12-13. Each decision took
the planner's recommendation; the rejected options are kept for audit.

| AD | Decision |
|---|---|
| AD-1 | All of the three files, #379 included; #206 and the mark left to #385 |
| AD-2 | One id map per root graph, in `src/model/id-map.ts` |
| AD-3 | The parser's `agedge` is its own module with C's probe order |
| AD-4 | A parsed key is `Edge.name` and no longer an attribute |
| AD-5 | `agnameof`'s static buffer is modelled per message, not as global state |
| AD-6 | API graphs keep `%` names, as in C |
| AD-7 | `parse('')` keeps returning an empty graph |
| AD-8 | `opensubg`'s depth message is not ported |
| AD-9 | Node lists are lists in the AST |

## AD-1: scope

**Question.** #379 is `queue:ready` on its own. Is it this mission's?

- **A. Leave it.** Rejected. #284 asks for edge keys to take ids as native
  does, which needs `agedge`'s key lookup. The audit must also port every
  branch of `bindattrs`, `endedge` and `newedge`, which is #379's whole cause.
  A second mission would rewrite the same lines.
- **B. Include it (chosen).** Its leftover is on `main` only: the exception in
  `test/read-graph/oracle.test.ts` and the section in
  `plans/read-graph-api/known-differences.md`. Those files are not on this
  branch, so T7 writes that on #379 for whoever merges.

## AD-2: the id map

**Question.** Where do ids live?

- **A. In `StmtProcessor`, as today, for graphs only.** Rejected: API objects
  never reach it (#286), and layout code makes nameless nodes from another
  counter (`agnode(g, null)`), which can now collide with a `%<id>` node.
- **B. `IdMap` on the root `Graph` (chosen).** It is C's `clos`: a counter and,
  per kind, the recorded `%` names. Maps are keyed by kind, as
  `lookup_by_name[objtype]` is.
- **C. Give every object a numeric id.** Rejected: nodes and subgraphs are keyed
  by name across the port. With `%` names renamed to `%<id>`, names are unique.

One limit stays: after a parse made a node `%3`, an API call for a node named
`"%3"` finds it, where C makes another. Say so in the `IdMap` comment.

## AD-3: agedge in the parser

C's order, which k06, k08, k16, k20 and k21 depend on:

1. Map the name without creating. A name not starting with `%` always maps. A
   `%` name maps only if recorded.
2. If it mapped, or there is no name and the graph is strict: look for (t,h),
   then for an undirected graph (h,t), first in this subgraph, then in the
   root. With no name, any key matches. A hit joins this subgraph.
3. Else, in a strict graph, if any edge (t,h) exists **in this subgraph**,
   there is no edge and the statement's attributes are dropped. Only this
   direction is checked, so `b -- a [key=y]` after `a -- b [key=x]` is made.
4. Else map with creation and make the edge.

`ok_to_make_edge` looks in the current subgraph, not the root, so a second key
in another subgraph makes a second strict edge (k21).

**Corrected while executing.** Planning said that when two strict edges a -> b
exist and a later `a -> b` has no key, C takes the one whose key string has the
lower address, and that the port may take the first made. It does not compare
keys there. `agfindedge_by_key` searches b's splay tree of incoming edges
(`dttree`) and stops at the first match from the root, so the answer follows the
tree's shape: every search and insertion before it, for any tail. 30 runs out of
30 agree in k22 to k28. The port now keeps the same tree (`EdgeIndex`, `dtSearch`).

What is left to chance in C is the order of two names, which is the order of
their addresses (`{a->b [key=k]} {a->b [key=l]} {c->b; d->b} a->b`: 15 runs to
15). The port orders names by first use. The fuzz skips a row whose native
output changes between runs; two of its 1500 graphs differ for this reason
although native was stable.

The lookup is O(log n) amortized, as in C.

## AD-4: where the key goes

- **A. Keep the attribute and compare it.** Rejected: native has no such
  attribute, in json, in the writer, or in `agget`.
- **B. `Edge.name` (chosen).** #379 says it, and #320 left the writer ready:
  `nonDefaultKey` and the `key` filter in `edgeEntries` go.

A `%` key leaves the name empty after a parse, because `agnameof` is NULL then.
The html mark on a key stays as it is (k11: `<x>` and `"x"` are two keys).
`serialize()` in `src/parser/index.ts` must print the key from the name.

## AD-5: the static buffer

`agnameof` writes a nameless object's `%<id>` into one buffer, so a call with
two of them prints the later one twice (`in label of edge %13 -> %13`).

- **A. Emulate the buffer globally.** Rejected: every `agnameof` call in C
  would need a counterpart in the same order.
- **B. A helper for the call sites that take several names (chosen).** It gets
  the names in C's argument order and gives every static one the value of the
  last static one. A name is static when its object is nameless and the id map
  does not hold it (AD-6).

C leaves the order in which a call's arguments are evaluated open. "The last one"
is the order of the carried oracle's build (clang on arm64, ADR-0006), left to
right; gcc on x86-64 often goes right to left and then prints the first one's id.
The tests compare with the oracle, so they guard this choice.

`fillMap` stores the buffer's pointer as a key, so a later lookup compares
with whatever the buffer holds then (b07). That lookup is in `utils.c` and is
not changed here; T7 reports it.

## AD-6: API graphs

`endgraph` clears the recorded `%` names, and only a parse runs it.
[api-names.c](harness/api/api-names.c) shows what a C program gets: `%a`, `%b`,
`%x` and the edge key `%k` keep their names; only nameless clusters collide in
`fillMap`. The issue asks whether the API path should model this. Yes: the
project ports C's behaviour, and the visible change is small (two `%` clusters
no longer warn and both can be found; an edge named `%k` prints its key).

Rejected: leaving it, which makes `clust-map.ts` treat a name C keeps as
nameless.

## AD-7: the empty graph

`dot` prints nothing for empty input, because `agread` gives no graph. The
port's `parse` returns a `Graph` by contract, and `src/parser/index.test.ts`
pins `parse('')`. Changing that would break callers. Keep it; verdict text in T6.

## AD-8: nesting

`opensubg` complains at depth 5000, but bison's own stack ends first
(`memory exhausted`, survey.md). The message cannot be printed. The port's
limit is the JavaScript stack: T2 makes the builder's overflow the same
`ParseError` as the parser's.

## AD-9: AST

`NodeStmt` holds a list of `NodeId`; an `EdgeStmt` endpoint is a list of
`NodeId` or a `SubgraphBody`; a `SubgraphStmt`, which is a statement, also carries
the attributes after it. Each node keeps its own port. The AST is internal: nothing
outside `src/parser` imports it.

## Blast radius

- **Data model:** `Graph` gets one root-only id map. No stored format.
- **API contracts:** no signature changes. Behaviour: node lists parse; a parsed
  edge's `attrs` no longer hold `key`, its `name` does; a `%` node is named
  `%<id>` after a parse. The last two are what #379 and #284 ask for. The
  commit body names them for callers.
- **Consumers:** code that reads a parsed edge's `attrs.get('key')`, sets
  `edge.attrs` to name an edge, or looks a parsed node up by its `%` name
  (`nodes.get('%x')`, `getLayout().nodes[].name`) must use `Edge.name` and the
  `%<id>` name. json, dot and svg output carry native's values. plantuml-engine
  builds its graphs through the API, or renders DOT text to svg without reading the
  parsed graph, so it has nothing to change.
- **Service dependencies:** none. No new package or environment variable.
- **Documentation against code:** `dot.pegjs` quotes the `nodelist` rule and
  then says it returns one `NodeId`; the code does that. The comment on
  `ensure` and #194's notes say nodes keep `%` names (T4).
  `agerr.ts` says the port strips a trailing `\n` C prints; `nomacros` prints
  none (T2).

## Operational readiness

- **Observability:** N/A, a library. The signal is the gates and the survey.
- **Rollback:** Reversible; revert the one commit. Tests read this directory's
  `harness/native/`, so moving `plans/` breaks them.
- **Scalability:** keyless edges in a graph that is not strict must not touch a
  lookup table. Time `parse` on corpus `2108` and `1718` on base and head;
  report a slowdown above 10%.
- **On-call:** the likely failures are an edge lost or merged (a wrong key
  probe) and wrong `%N` numbers; the probes and the fuzz run detect both.
- **Compatibility:** see API contracts.

## Baseline (planning, 2026-12-13, base `ef7f70d1`)

`npm run typecheck` exit 0. `npm test` exit 0: 674 files, 17567 tests. Tree
clean. The project has no separate lint command.
