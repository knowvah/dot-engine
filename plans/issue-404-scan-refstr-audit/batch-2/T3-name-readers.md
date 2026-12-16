# T3: names read as C's text (#206)

## Context

[AD-4](../decisions.md#ad-4-names). A node, subgraph or edge-key name keeps the
mark as identity (C compares refstr pointers; `IdMap`, `EdgeIndex`, `nodes` and
`subgraphs` compare marked names since #321). C's `agnameof` returns the text.
The port's `agNameOf` returns the raw name, and most text readers use `.name`
directly, so the mark leaks: `subgraph <cluster_a>` is no cluster (h04), plain
prints `node "^Ah"` (h03), labels `\N` hold the mark (h05), messages name
`\u0001n` (h02).

## Task

1. `agNameOf` and `agNamesOf` (`src/model/cgraph-ops.ts`) return `textOf(name)`.
   `isLocalName` already reads the text.
2. Classify every `.name` read of a node, graph or edge in `src/` (about 210
   reads in about 80 files at the base; `grep -rn "\.name\b" src`, skipping
   non-cgraph objects such as fonts, symbols, plugins). Identity (map keys,
   comparing two objects' names, IdMap, EdgeIndex): raw. Text (any output,
   messages, `\N \G \T \H \E` substitution, labels, `cluster` and `%` prefix
   tests, svg ids and titles, json `name`, plain names): `agNameOf`. Writers that
   ask `aghtmlstr` of a name (`write.c`, plain's `agcanonStr`) keep
   `isHtmlValue(name)` on the raw name. Journal the classification as a table
   in `harness/name-readers.md` (file:line, identity|text|writer).
3. A fitness test: render each probe graph that holds html and no 0x01 byte
   (h03, h04, h12, h14, h15, v01; T4 adds every other `h*` probe once the mark
   is U+DFFF) in `dot`, `xdot`, `plain`, `json`, `svg`, `cmapx` with every
   engine that lays it out, and assert no
   output and no message contains `HTML_STRING_MARK`. It stays when T4 changes
   the mark.

## Write-set

`src/model/cgraph-ops.ts`, `harness/name-readers.md` (new), the text readers of
step 2 (push-forward), `src/model/html-mark-leak.test.ts` (new) or a sibling,
tests that pinned a leaked mark.

## Read-set

`src/model/cgraph-ops.ts:25-120`, `src/common/subst.ts`, `src/common/clust-map.ts`,
`src/render/dot/agwrite.ts`, `src/render/json.ts`, `lib/cgraph/id.c:agnameof`,
`lib/common/utils.c:is_a_cluster`, `lib/common/labels.c:strdup_and_subst_obj0`,
`lib/common/output.c:write_plain` (plain), `harness/survey.md` rows h.

## Interface contracts

Input from T2: `AttrMap`. Output for T4: no text reader reads a name raw; the
fitness test of step 3.

## Acceptance (Given/When/Then)

- Given h04 (#206's input), when rendered `svg`, `plain`, `json0`, `dot`, then
  each equals native (svg structurally): a cluster `clust1` titled
  `cluster_a`, `node <nn> ... nn`, json `"name": "cluster_a"`.
- Given h14 (`<n> -- "n" -- n`), when rendered `plain`, then `<n>` and `n` are
  two nodes, printed `node <n>` and `node n`, as native.
- Given h05 (`<\x01x> -> b`), when rendered `plain`, then the node prints
  `node <\x01x> ... "\x01x"` as native: the name's own 0x01 stays, the mark
  goes (the rest of h01, h02, h06 waits for T4).
- Given the fitness test, when run, then green.

## Quality bar

Gates 1 to 3. Each text reader touched has a test, or is covered by the fitness
test and named in `name-readers.md`.

Observability: N/A — no new observable operations.
Rollback: reversible.
