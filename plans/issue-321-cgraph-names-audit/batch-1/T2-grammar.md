# T2: node lists, concatenation, subgraph attributes, macros

## Context

`dot.pegjs` quotes `nodelist : node | nodelist ',' node` and accepts one node.
`Atom` joins strings with the html mark still on them. A subgraph statement
drops the attributes after it.

## Task

1. `Simple` takes a comma-separated node list, or one subgraph. AST as in AD-9.
   Nodes are created as they are read, left to right, so a list in an edge
   statement creates its nodes before a later endpoint does.
2. Node statement: apply the attributes to every node in list order, repeats
   included. Edge statement: every tail node with its own port, to every head
   node with its own port, in list order. A repeated node makes a repeated
   edge (l04).
3. A subgraph statement with attributes binds their names as node attributes
   (`endnode` calls `bindattrs(AGNODE)`) and applies them to no node.
4. `concat`: the joined string is plain text whatever its parts were. Use
   `textOf` from `src/common/html-string.ts`, not a literal mark, because #385
   will change the mark. A single html string keeps its mark.
5. `nomacros`: C's text has no newline, so use `agerrPartial` (s03).
6. `parseDecoded`: a `RangeError` from the builder becomes the `ParseError` the
   parser's own overflow becomes.
7. Correct the comments that describe the old behaviour.

## Write-set

`src/parser/dot.pegjs`, `src/parser/ast.ts`, `src/parser/builder.ts`,
`src/parser/index.ts`, `src/parser/scan-token.ts` (only if a message moves),
`src/parser/grammar-actions.test.ts` (new) and the existing parser tests.
`src/parser/dot.js` is generated and ignored; `npm run typecheck` rebuilds it.

## Read-set

[../decisions.md](../decisions.md) AD-8, AD-9; `lib/cgraph/grammar.y:128-230,
346-515`; `src/common/agerr.ts:160-195`; `harness/native/`.

## Interface output (T3)

```ts
interface NodeStmt { type: 'node'; ids: NodeId[]; attrs: AttrPair[] }
interface EdgeStmt { type: 'edge'; nodes: Array<NodeId[] | SubgraphStmt>; attrs: AttrPair[] }
interface SubgraphStmt { type: 'subgraph'; id: string | null; stmts: ParsedStmt[]; attrs?: AttrPair[] }
```

## Acceptance (Given/When/Then)

- Given l01 to l05, l10, fdp-l11 and osage-l11, when rendered, then each format
  equals native. (l08 needs T4; l09 needs T3 only if it still differs.)
- Given l06, l07, c05 and s08, when parsed, then a `ParseError` is thrown and
  the message equals `harness/native/<probe>.err`.
- Given c02, c03 and c06, when rendered, then labels and colours equal native
  and no output holds U+0001.
- Given s12 and s03, when rendered, then text and stderr equal native.
- Given 1000 and 2499 nested blocks, when parsed, then `GENERIC_ERROR`.

Quality bar: TDD; typecheck and parser tests green; one test per branch.
Observability: N/A, no new observable operations. Rollback: reversible.
Commit: `fix(T2): parse node lists and join strings as grammar.y does`.
