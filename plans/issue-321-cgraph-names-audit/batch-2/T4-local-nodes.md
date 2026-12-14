# T4: node names that start with % (#284)

## Context

cgraph gives such a node an anonymous id and forgets its text when the parse
ends. The port keeps the text as the node's name.

## Task

`NodeRegistry.ensure` maps a local name through the id map: the same text finds
the same node during the parse, and the node is named `%<id>`. Every caller goes
through `ensure`; check the maps that are keyed by the written name.
Correct the comments that say nodes keep their `%` text.

Follow the rule the subgraph path already has for html `<%x>`: it keeps its own
id, and the mark is not part of the new name.

## Write-set

`src/parser/builder.ts`, `src/parser/builder-local-names.test.ts`.

## Read-set

`lib/cgraph/node.c:agnode`; `lib/cgraph/id.c:104-131`;
`.agent-notes/issue-320.md` (last but one observation).

## Interface input

`IdMap.localId('node', name, true)` (T1).

## Acceptance (Given/When/Then)

- Given `digraph G { subgraph cluster_a { "%n" -> b } subgraph { c } }`, when
  rendered, then the node is `%1` in plain, svg and json, and the nameless
  subgraph is `%5` in json.
- Given every n probe, c04 and l08 on their engines, when rendered, then each
  format equals native. (n05 needs T5.)
- Given the literal names `"%1"` and `"%3"` in a nameless graph (n03), then they
  are numbered as native numbers them, and no two nodes share a name.

Quality bar: TDD; typecheck and parser tests green. Observability: N/A, no new
observable operations. Rollback: reversible.
Commit: `fix(T4): give % node names cgraph's anonymous ids`.
