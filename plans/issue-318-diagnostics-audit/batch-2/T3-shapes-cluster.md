# T3: common/shapes.c and dotgen/cluster.c diagnostics (#216, #269, #225)

## Context

| C (16.1.2) | Text | Port symbol | Probe / corpus | Child |
|---|---|---|---|---|
| `shapes.c:unrecognized` :363-366, called from `poly_port` :2910 and `record_port` :3752 | `node %s, port %s unrecognized` | `polyPort` `src/common/compass-port.ts:382`; `recordPort` `src/common/record-port.ts:42` | `dot-c216-port-unrec`, `dot-c216-record-port0`, `dot-c216-headport` (a `headport="b:zz"` is parsed as port `b`); corpus `2764`, `2764_1`, `2765`, `graphs-b145` | #216 |
| `poly_port` :2894 (html port) | `node %s, port %s, unrecognized compass point '%s' - ignored` | `polyPort` html branch | `dot-s2894-html-compass` | — |
| `record_port` :3747 | same text | `recordPort` | `dot-s3747-record-compass` | — |
| `record_init` :3682 | `bad label format %s` | `recordInit` `src/common/record.ts:379` | `dot-c269-bad-record` (native exit 1, empty stdout: #299) | #269 |
| `poly_init` :2117 | `node '%s', graph '%s' size too small for label` | `src/common/nodeinit.ts` (`poly_init`) | `dot-s2117-too-small`; corpus `tree-doc-infosrc-fixed` | — |
| `record_init` :3693 | commented out in C | — | — | not needed (journal) |
| `cluster.c:mark_clusters` :306 | `%s was already in a rankset, deleted from cluster %s` with `agnameof(g)` | `src/layout/dot/cluster.ts:301` uses `g.name` | `dot-c225-anon-rankset`; corpus `2759`, `2759_1` (only once #160's throw is gone: check) | #225 |

Notes: `agnameof` of an anonymous graph is `%<id>` (#225: `%1`); use
`agNameOf` (`src/model/cgraph-ops.ts`) at both name sites of the cluster.c
line and at `poly_init`'s `agnameof(agraphof(n))` (native prints `graph '%1'`
on the root of an anonymous `digraph {}`). The `unrecognized` call count per
edge must equal native's (port resolution can run more than once per edge in
the port: count lines on `graphs-b145` and `2765`).

Corpus `2761` (dot): the port names the component `_cc_1` in the rankset
warning where native says `_cc_0` (`2761_1` matches). Diagnose (instrument
both sides); the name likely comes from component numbering
(`lib/pack/ccomps.c`), outside this task: then file per the queue rules
([../harness/survey.md](../harness/survey.md#known-exceptions-to-the-expected-head-values)).

## Task

Port the five live sites and their surrounding branches; `record_init`'s
re-parse as `\N` already exists (keep it). Tests per row, stderr against
[../harness/native/](../harness/native/).

## Write-set

`src/common/compass-port.ts`, `src/common/record-port.ts`,
`src/common/record.ts`, `src/common/nodeinit.ts`,
`src/layout/dot/cluster.ts`, their tests, new sibling helpers.

## Read-set

`shapes.c:363-366,2100-2125,2875-2915,3665-3700,3730-3760`,
`cluster.c:290-320`, the port symbols above.

## Acceptance criteria

- Given each probe in the table, when rendered by the port with its engine,
  then stderr equals native's file; stdout equals the base's.
- Given corpus `2765`, when rendered, then the six `port 0 unrecognized`
  lines equal native's, in order.
- Given `dot-c225-anon-rankset`, then the line ends `deleted from cluster %1`.

## Observability / rollback

N/A — stderr text. Reversible.
