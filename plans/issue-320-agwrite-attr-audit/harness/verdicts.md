# Inventory verdicts: attr.c and write.c

Every row of the two files with `gap=1` or `diag=1` in
`~/git/knowvah/dot-engine/plans/function-inventory/functions.tsv` (read-only).
T5 fills the last column with one of:

- `ported here (T<n>)` with the port symbol;
- `already ported as <symbol>` (add the `@see`, no behaviour change);
- `not needed: <reason>` (memory, debug, unreachable from the port's entry points).

The planning hint is where to look, not a verdict.

| C function | file:line | inventory | gap | diag | planning hint | verdict (T5) |
|---|---|---|---|---|---|---|
| `agdatadict` | `lib/cgraph/attr.c:49` | absent | 1 | 0 | model: `Graph` fields | already ported as `Graph.nodeDefaults`, `edgeDefaults`, `attrs` (`src/model/graph.ts`); always present, so `cflag` has no case |
| `agdictof` | `lib/cgraph/attr.c:58` | absent | 1 | 1 | diag: unreachable kind (registry: not needed) | already ported as the `AttrDict` values `graphDict`, `NODE_DICT`, `EDGE_DICT` (`src/render/dot/graph-dict.ts`). Diagnostic not needed: `AttrKind` has no unknown kind (the failure registry says the same) |
| `agnewsym` | `lib/cgraph/attr.c:78` | absent | 1 | 0 | model: provenance sets | ported here (T1, T2): `SymNames.bind`, `declareGraphAttr` (`src/parser/graph-attr-syms.ts`); `print` is the `print*Attrs` sets |
| `agcopydict` | `lib/cgraph/attr.c:89` | absent | 1 | 0 | ProtoGraph only | not needed as a copy: the only symbol a root copies from ProtoGraph is `node [label="\N"]` (`gvContext`), which `NODE_DICT` and `nodeDefaultsAt` hold. `-G`/`-N`/`-E` defaults are the command line's |
| `agmakedatadict` | `lib/cgraph/attr.c:102` | absent | 1 | 0 | model: parent chain is the view | already ported as `Graph.parent`: the chain is the dictionary view (`effectiveGraphDefaults`, `defaultsAt`, `walkedSymbols`) |
| `agdictsym` | `lib/cgraph/attr.c:131` | absent | 1 | 0 | `effectiveGraphDefaults` / defaults walk | ported here (T4): `defaultsAt` (`src/render/dot/obj-record.ts`); `effectiveGraphDefaults` and `SymNames.bind` for the parser |
| `agattrsym` | `lib/cgraph/attr.c:146` | absent | 1 | 0 | same | already ported as `agGraphAttr` (`src/model/cgraph-ops.ts`); node and edge reads take the map value |
| `topdictsize` | `lib/cgraph/attr.c:158` | absent | 1 | 0 | memory sizing | not needed: memory (length of the value array; the port's values are maps) |
| `agattrrec` | `lib/cgraph/attr.c:205` | absent | 1 | 0 | `attrs` | already ported as the `attrs` map of `Graph`, `Node` and `Edge` |
| `getattr` | `lib/cgraph/attr.c:223` | absent | 1 | 0 | `agGraphAttr` | already ported as `agGraphAttr` (`src/model/cgraph-ops.ts`) |
| `setattr` | `lib/cgraph/attr.c:257` | tagged | 0 | 1 | T2: diag `agwarningf` | ported here (T2): `declareGraphAttr`, `declareObjDefault`; the diagnostic is `warnLayoutUpdate` |
| `agattr_html` | `lib/cgraph/attr.c:337` | absent | 1 | 0 | html marker on the value | already ported as `setHtmlAttr` (`src/api/builder.ts`); a parsed html value carries the marker of `src/common/html-string.ts` |
| `agnxtattr` | `lib/cgraph/attr.c:362` | mentioned | 1 | 0 | map iteration | already ported as `nodeEffectiveAttrs` (`src/render/json.ts`): map iteration, sorted where the order shows |
| `agraphattr_init` | `lib/cgraph/attr.c:379` | absent | 1 | 0 | T2 `agmakeattrs` | ported here (T2): `agmakeattrs` (`src/parser/graph-attr-syms.ts`). A subgraph made through the API copies nothing: #264, needs a ruling |
| `agnodeattr_init` | `lib/cgraph/attr.c:409` | absent | 1 | 0 | `nodeDefaultsSnapshot` | already ported as `effectiveNodeDefaults` into `nodeDefaultsSnapshot` (`src/parser/builder.ts`) |
| `agedgeattr_init` | `lib/cgraph/attr.c:428` | absent | 1 | 0 | `snapshotEdgeDefaults` | already ported as `snapshotEdgeDefaults` (`src/parser/builder.ts`) |
| `agset_` | `lib/cgraph/attr.c:464` | mentioned | 1 | 0 | `attrs.set` | already ported as `attachObj` (`src/render/dot/write-back.ts`). FAILURE for an undeclared name cannot happen there: `attach_attrs` declares each name first |
| `agset` | `lib/cgraph/attr.c:474` | mentioned | 1 | 0 | `attrs.set` | already ported as `attachObj` (`src/render/dot/write-back.ts`); an html value keeps its marker, so there is no flag to look up |
| `agset_text` | `lib/cgraph/attr.c:489` | absent | 1 | 0 | `attrs.set` | already ported as `attachObj` (`src/render/dot/write-back.ts`) |
| `agset_html` | `lib/cgraph/attr.c:493` | absent | 1 | 0 | `setHtmlAttr` | already ported as `setHtmlAttr` (`src/api/builder.ts`) |
| `agxset_text` | `lib/cgraph/attr.c:536` | absent | 1 | 0 | `attrs.set` | ported here (T3, T4): `agxsetGraph` (`src/model/cgraph-ops.ts`) for a graph, `attachObj` for a node or an edge |
| `agxset_html` | `lib/cgraph/attr.c:540` | absent | 1 | 0 | html marker | already ported as `setHtmlAttr` (`src/api/builder.ts`) |
| `agsafeset` | `lib/cgraph/attr.c:559` | mentioned | 1 | 0 | write-back | already ported as `agxsetGraph` (`src/model/cgraph-ops.ts`): its callers here store the keys `storedGraphAttrs` computes (`bb`, the label triple, the draw strings, `xdotversion`) and gvLayout's `bb`, with the default `""`, which a missing map entry is |
| `agraphattr_init_wrapper` | `lib/cgraph/attr.c:599` | absent | 1 | 0 | late init, unreachable | not needed: `agapply` callback of `init_all_attrs` |
| `init_all_attrs` | `lib/cgraph/attr.c:612` | absent | 1 | 0 | late init, unreachable | not needed: gives records to objects made before the first attribute; every port object is made with its maps |
| `write_canonstr_` | `lib/cgraph/write.c:233` | absent | 1 | 0 | `agstrcanon` / `agstrcanonText` | already ported as `agstrcanon` (`chk` true) and `agstrcanonText` (`chk` false) (`src/render/agstrcanon.ts`) |
| `has_no_edges` | `lib/cgraph/write.c:432` | absent | 1 | 0 | T4 | ported here (T4): `WriteScope.linked` (`src/render/dot/types.ts`), built by `openScope` |
| `set_attrwf` | `lib/cgraph/write.c:717` | mentioned | 1 | 0 | `ctx.attrsWritten` | already ported as a new `SerCtx.attrsWritten` for each write (`src/render/dot/types.ts`) |
| `after_write` | `lib/cgraph/write.c:816` | absent | 1 | 0 | memory | not needed: memory |

## Branches of tagged functions

A tag says the function was named, not that every branch was ported. T5 reads
each tagged row of the two files against the C and lists here any branch that
is missing, with `ported here`, `not needed: <reason>` or an issue number.

| C function | branch | verdict (T5) |
|---|---|---|
| `setattr` | update, new local, new global | ported here (T2). `addattr` on a new global symbol: an absent map entry is its empty value |
| `agattr_`, `agattr` | `g == NULL` (ProtoGraph) | not needed: the port has no process-wide defaults; see `agcopydict` |
| `setattr`, `agxset_` | `agmethod_upd` callbacks | not needed: nothing in the port registers one |
| `agmakeattrs` | a record that already exists | not needed: an assertion; a port object is initialised once |
| `unviewsubgraphsattr` | all | already ported as `pinSubgraphsAttr` |
| `agget` | no symbol: NULL | already ported as `agGraphAttr` (`undefined`) |
| `agcopyattr` | type mismatch, missing symbol, html | already ported in `cloneNode`/`cloneEdge` (`src/layout/dot/splines-clone.ts`): same kind by type, and the marker keeps html |
| `write_dict` | the parent view stays on the top graph | ported here (T4): `walkedSymbols`; `harness/subg` |
| `write_dict` | empty values and `print` | ported here (T3): `dictEntries` |
| `write_hdr`, `is_anonymous` | a name that starts with `%` | already ported as `isAnonymous`; the branch for a user id discipline is not needed |
| `irrelevant_subgraph` | missing records or dictionaries | not needed: every port graph has them |
| `write_edge_name` | no name (a `%` key), empty name (`<>`) | ported here (T5): `edgeKey`; probe w05 |
| `write_edge_name` | `terminate` | not needed: `edges_done` lets each edge be written once, after `set_attrwf` cleared the flags |
| `write_port` | empty html value | ported here (T5): `portSuffix`; probe w06 |
| `write_port` | `port == NULL` | an undeclared port is an absent map entry |
| `write_nodename` | no name (`_N_SUSPECT`) | not needed: `agnameof` answers for every node. A `"%x"` node prints as `%3` in native; that is `id.c`, #321 |
| `agwrite` | html `linelength` | ported here (T5): `linelengthOf`; probe w07 |
| all of `write.c` | `EOF` returns | not needed: the port writes to a string |
