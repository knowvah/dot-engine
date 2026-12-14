# Inventory verdicts: id.c, imap.c, grammar.y

Every row of the three files with `gap=1` or `diag=1` in
`~/git/knowvah/dot-engine/plans/function-inventory/functions.tsv` (read-only).
T6 fills the last column with one of:

- `ported here (T<n>)` with the port symbol;
- `already ported as <symbol>` (add the `@see`, no behaviour change);
- `not needed: <reason>`.

The planning hint is where to look, not a verdict.

| C function | file:line | inventory | gap | diag | planning hint | verdict (T6) |
|---|---|---|---|---|---|---|
| `cons_node` | `lib/cgraph/grammar.y:243` | absent | 1 | 0 | AST `NodeId` | already ported as `EndNode` (`src/parser/builder.ts`), built from the AST `NodeId` (`src/parser/ast.ts`) |
| `cons_attr` | `lib/cgraph/grammar.y:246` | absent | 1 | 0 | AST `AttrPair` | already ported as `AttrPair` (`src/parser/ast.ts`) |
| `cons_list` | `lib/cgraph/grammar.y:249` | absent | 1 | 0 | T2: AST node list | ported here (T2): `Endpoint`, a `NodeId[]` (`src/parser/ast.ts`); `NodeList` in `src/parser/dot.pegjs` |
| `cons_subg` | `lib/cgraph/grammar.y:252` | absent | 1 | 0 | AST `SubgraphStmt` | ported here (T2): `Endpoint`, a `SubgraphStmt` (`src/parser/ast.ts`) |
| `delete_items` | `lib/cgraph/grammar.y:270` | absent | 1 | 0 | memory | not needed: memory |
| `deletelist` | `lib/cgraph/grammar.y:282` | absent | 1 | 0 | memory | not needed: memory. Emptying the lists after a statement has no case: each AST statement holds its own |
| `listapp` | `lib/cgraph/grammar.y:288` | absent | 1 | 0 | array push | already ported as the array each list rule builds in written order: `AttrDefs`, `NodeList` (`src/parser/dot.pegjs`) |
| `appendattr` | `lib/cgraph/grammar.y:297` | absent | 1 | 0 | `AttrDefs` (dot.pegjs) | already ported as `AttrDefs`, `AttrAssignment` (`src/parser/dot.pegjs`) into `AttrPair` (`src/parser/ast.ts`). `assert(value != NULL)`: the rule needs a value |
| `bindattrs` | `lib/cgraph/grammar.y:307` | mentioned | 1 | 0 | T2, T3: `SymNames.bind` (skip `key`) | ported here (T2, T3): `SymNames.bind` (`src/parser/graph-attr-syms.ts`) skips an edge's `key` in every statement; `processSubgraphStmt` binds what follows a lone subgraph (s12) |
| `applyattrs` | `lib/cgraph/grammar.y:324` | absent | 1 | 0 | T3: `applyAttrs` | ported here (T3): `applyAttrs` (`src/parser/builder.ts`). The mark of an html value is `agxset_html`; the `T_atom` branch is only asserts about `key`, which `bind` left out |
| `nomacros` | `lib/cgraph/grammar.y:346` | absent | 1 | 1 | T2: diag, partial line (s03) | ported here (T2): `AttrStmt` (`src/parser/dot.pegjs`) through `agerrPartial`, with no newline (s03); `flushPending` ends the line |
| `endnode` | `lib/cgraph/grammar.y:416` | absent | 1 | 0 | T2: `processNodeStmt`, subgraph with attributes | ported here (T2): `processNodeStmt`, `processSubgraphStmt` (`src/parser/builder.ts`) |
| `getedgeitems` | `lib/cgraph/grammar.y:434` | absent | 1 | 0 | T2: `processEdgeStmt` endpoints | ported here (T2): `resolveEndpoint` (`src/parser/builder.ts`). "else nil append" has no case: `simple` is never empty |
| `concat` | `lib/cgraph/grammar.y:489` | mentioned | 1 | 0 | T2: `Atom` (c02, c03, c06) | ported here (T2): `Atom` (`src/parser/dot.pegjs`) (c02, c03, c06) |
| `concatPort` | `lib/cgraph/grammar.y:503` | absent | 1 | 0 | `portStringOf` | ported here (T2): `portStringOf` (`src/parser/builder.ts`): a joined port is plain text, a single html one keeps its mark (p05) |
| `startgraph` | `lib/cgraph/grammar.y:568` | absent | 1 | 0 | `buildFromAst` | already ported as `buildFromAst` (`src/parser/builder.ts`). `ctx->G != NULL` is `agconcat` into a graph, which has no entry point |
| `opensubg` | `lib/cgraph/grammar.y:586` | tagged | 0 | 1 | diag: unreachable, bison stops first (survey.md, Nesting) | already ported as `processSubgraph` (`src/parser/builder.ts`). Diagnostic not needed: bison's own stack ends first (`memory exhausted`, survey.md, Nesting). Too deep a nesting is a `ParseError`, ported here (T2): `tooDeeplyNested` (`src/parser/index.ts`) |
| `closesubg` | `lib/cgraph/grammar.y:597` | absent | 1 | 0 | recursion of `processSubgraph` | already ported as the return of `processSubgraph` (`src/parser/builder.ts`): the graph it returns is `S->subg` |
| `graph_error` | `lib/cgraph/grammar.y:619` | absent | 1 | 0 | `parseDecoded` throws: no graph | already ported as `parseDecoded` (`src/parser/index.ts`): it throws, so there is no graph to close |
| `agconcat` | `lib/cgraph/grammar.y:630` | absent | 1 | 0 | no entry point adds to an existing graph | not needed: no entry point adds to an existing graph. Its other branch, a missing graph (`aglexbad`), is a throw in `parseDecoded`; an empty input gives an empty graph by the port's contract (AD-7) |
| `agread` | `lib/cgraph/grammar.y:652` | absent | 1 | 0 | `parse` | already ported as `parse` (`src/parser/index.ts`) |
| `idopen` | `lib/cgraph/id.c:34` | absent | 1 | 0 | T1: `IdMap` construction | ported here (T1): `IdMap`, one per root, counter 0 (`src/model/id-map.ts`); `Graph.ids` |
| `idprint` | `lib/cgraph/id.c:76` | absent | 1 | 0 | T1 | ported here (T4, T5): a name is its own text, an odd id has none: `hasStaticName`, `agNameOf` (`src/model/cgraph-ops.ts`) |
| `idregister` | `lib/cgraph/id.c:86` | absent | 1 | 0 | empty in C | not needed: empty in C |
| `agfreeid` | `lib/cgraph/id.c:133` | absent | 1 | 0 | deletion: check `agdelnode`, `agdelsubg` | not needed: `aginternalmapdelete` matters only for a recorded name that is used again after its object is gone. The end of a parse drops the records, the API deletes no object, and the nodes and component graphs the layouts delete (nameless ones, and fdp's `__N:<cluster>` nodes, `cluster-edges.ts`, `dot/init.ts`) never had a name that starts with `%`, so no record is left behind |
| `agregister` | `lib/cgraph/id.c:172` | absent | 1 | 0 | empty discipline call | not needed: calls `idregister`, which is empty |
| `idcmpf` | `lib/cgraph/imap.c:29` | absent | 1 | 0 | T1: `Map` key | ported here (T1): `IdMap.byName` (`src/model/id-map.ts`). No id order is needed: each lookup is by name, the port's key for an object |
| `namecmpf` | `lib/cgraph/imap.c:49` | absent | 1 | 0 | T1: `Map` key | ported here (T1): the `Map` key of `IdMap.byName` (`src/model/id-map.ts`), html mark included, as C compares interned pointers |
| `find_isym` | `lib/cgraph/imap.c:126` | absent | 1 | 0 | T1 | ported here (T1): `IdMap.holds` (`src/model/id-map.ts`) |
| `aginternalmapclearlocalnames` | `lib/cgraph/imap.c:167` | mentioned | 1 | 0 | T1: end of parse | ported here (T1): `IdMap.clearLocalNames` (`src/model/id-map.ts`), called at the end of `buildFromAst` |
| `closeit` | `lib/cgraph/imap.c:185` | absent | 1 | 0 | memory | not needed: memory |

## Branches of tagged functions

A tag says the function was named, not that every branch was ported. T6 reads
each row below against the C and records any branch the port lacks: `ported
here`, `not needed: <reason>` or an issue number.

| C function | file:line | verdict (T6) |
|---|---|---|
| `newitem` | `lib/cgraph/grammar.y:234` | already ported as the AST objects (`src/parser/ast.ts`) and `EndNode` (`src/parser/builder.ts`); `gv_alloc` has no case |
| `push` | `lib/cgraph/grammar.y:255` | already ported as the recursion of `buildGraph` (`src/parser/builder.ts`); the three lists of a level are its statements |
| `pop` | `lib/cgraph/grammar.y:262` | already ported as the return of `buildGraph` (`src/parser/builder.ts`) |
| `attrstmt` | `lib/cgraph/grammar.y:355` | already ported as `processAttr` (`src/parser/builder.ts`) with `declareGraphAttr`, `declareObjDefault` (`src/parser/graph-attr-syms.ts`); `edge [key=..]` ported here (T3, k05). Not needed: `aptr->str == NULL` (the rule needs a value) and `fixed` (nothing in the tree sets it, so `!fixed` always holds) |
| `appendnode` | `lib/cgraph/grammar.y:396` | ported here (T2): `StmtProcessor.appendNode`, which also adds an existing node to the subgraph (`src/parser/builder.ts`) |
| `endedge` | `lib/cgraph/grammar.y:449` | ported here (T2, T3): `processEdgeStmt` (`src/parser/builder.ts`), `keyOf` (`src/parser/graph-attr-syms.ts`): the last `key` wins |
| `edgerhs` | `lib/cgraph/grammar.y:516` | ported here (T2): the inner loops of `processEdgeStmt` (`src/parser/builder.ts`); a subgraph end has no port |
| `mkport` | `lib/cgraph/grammar.y:534` | ported here (T3): `StmtProcessor.mkport` (`src/parser/builder.ts`); an empty port is stored (p06), the name is declared once |
| `newedge` | `lib/cgraph/grammar.y:546` | ported here (T3): `StmtProcessor.newedge` (`src/parser/builder.ts`) with the port swap (p01, k09); a refused edge drops the statement |
| `endgraph` | `lib/cgraph/grammar.y:580` | already ported: `aglexeof` is `GraphEof` (`src/parser/dot.pegjs`) and the slice in `parseDecoded` (`src/parser/index.ts`); the clear is ported here (T1), end of `buildFromAst` (`src/parser/builder.ts`) |
| `idmap` | `lib/cgraph/id.c:43` | ported here (T1): `IdMap.nextAnonId` (`src/model/id-map.ts`) for a nameless object. A named one keeps its name as its identity; `createflag` false (`agstrbind`) is a plain map lookup |
| `agmapnametoid` | `lib/cgraph/id.c:104` | ported here (T1): `IdMap.localId`, `isLocalName` (`src/model/id-map.ts`, `src/model/cgraph-ops.ts`); callers `NodeRegistry.ensure`, `processSubgraph`, `EdgeIndex.newedge`, `agnode`, `agsubg`, the builder. A discipline that cannot map strings has no case |
| `agnameof` | `lib/cgraph/id.c:145` | ported here (T5): `agNameOf`, `agNamesOf`, `hasStaticName` (`src/model/cgraph-ops.ts`). An edge's NULL is `Edge.name === ''`, read by `edgeKey` (`src/render/dot/obj-record.ts`) |
| `aginternalmaplookup` | `lib/cgraph/imap.c:84` | ported here (T1): `IdMap.localId` with `create` false (`src/model/id-map.ts`); `AGINEDGE` has no case, the kinds are `AttrKind` |
| `aginternalmapinsert` | `lib/cgraph/imap.c:105` | ported here (T1): `IdMap.insert` (`src/model/id-map.ts`) |
| `aginternalmapprint` | `lib/cgraph/imap.c:141` | ported here (T1, T5): `IdMap.holds` (`src/model/id-map.ts`), read by `hasStaticName` |
