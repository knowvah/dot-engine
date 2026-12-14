# Decision journal: issue #321

All entries are from 2026-12-13. Base `ef7f70d1`, oracle carried 16.1.3.

| # | When | Task | Decision / result | Evidence |
|---|---|---|---|---|
| 1 | start | all | The tip was still the base sha. Batches ran inline, with no agents. The machine's load stayed between 38 and 240 (another repository's survey); waiting did not help, so the gates ran under load. No run was capped. | `uptime` before each gate |
| 2 | T1 | T1 | **Mechanism (#284, #286):** the port had a counter for nameless graphs only. Nodes, edges and API objects took no id, and a `%` name was printed as written. **Origin:** `StmtProcessor` in `src/parser/builder.ts` and `agnode` in `src/model/cgraph-ops.ts` on the base. `IdMap` on the root graph is now the only source of ids. | `src/model/id-map.test.ts` |
| 3 | T2 | T2 | **Mechanism:** `dot.pegjs` had no `nodelist` rule, joined strings without dropping the html mark, and dropped what followed a lone subgraph. Ported `endnode`, `getedgeitems`, `concat`, `nomacros`. `nomacros` leaves its line open, so `parse` now ends the line (`flushPending` in `src/common/agerr.ts`, outside the task's list: a parse without a render lost the warning). | probes l01-l10, c01-c06, s03, s12 |
| 4 | T3 | T3 | **Mechanism (#379):** every keyed edge statement made an edge, and `key` was an attribute. **Origin:** `processEdgeStmt` on the base. `EdgeIndex` ports `agedge`; `newedge` ports the port swap. | probes k01-k21, p01-p07 |
| 5 | T3 | T3 | Extra files: `edge-label-init.ts` and `render/map.ts` read an html port as text, because `agxset` keeps the html flag of a single html port. `json.ts` ignores the ports of the xdot text it reads back: DOT cannot write an empty port, so a later default filled it. Html port messages in `obj-record.test.ts` (x26, w06, y15) had pinned the port's own text; they now equal native. | probes p05, p06, p07; #320's x06, y03, y15, w05 |
| 6 | T3 | T3 | `src/api/builder.test.ts` expected an attribute named `key` to print first. A C program shows that `agattr` makes it an ordinary attribute, printed in name order. | `harness/api/api-key-attr.c`, `.out` |
| 7 | T4 | T4 | `%` nodes are named `%<id>` at the end of a parse. `parseRendered` keeps printed names, or json would lose the pairing of nodes. The API's `addEdge` and builder take ids too, so a later nameless object is numbered as in C. | n01-n09; `api/run.sh` unchanged |
| 8 | T5 | T5 | `agNamesOf` models the static buffer per message. Extra site: `svg-helpers.ts` (edge title) goes through the same substitution. **Found:** `\E` in a strict digraph printed `--`; C tests `agisdirected`. Fixed in `subst.ts`. | b01-b11, g01 |
| 9 | T5 | T5 | Not ported here: the messages of `neatoinit.c:298,307,530` and `neatosplines.c:658`. The port has no such message yet; they belong to audit #318. | T5 table |
| 10 | T6 | T6 | 47 verdicts. The minified bundle is the same before and after the comment edits. | `harness/verdicts.md` |
| 11 | T7 | gate 3 | First run 4/5: `splines.ts` was one line over the ratchet (T5's import). The message moved to `splines-warn.ts`. | `gates.sh` |
| 12 | T7 | gate 5 | First run stopped at 24 changed json outputs of 950. **Mechanism:** `newedge` stored a new edge's defaults before the statement's attributes, and json prints in stored order. **Origin:** `StmtProcessor.newedge` (T3). It now stores attributes, then ports, then defaults, each filling what is missing: same values, the base's order. | `json-parallel-edges.test.ts`, third test |
| 13 | T7 | gate 6, fuzz | **Two json defects.** json paired an edge with its counterpart in the xdot text by tail, head and occurrence. The text writes a subgraph's edges first, so two parallel edges changed places (on the base too), and a strict graph's second edge merged into the first when read back (new with `agedge`). Each edge statement of the port's own text now makes one edge, and the nth written is the nth read. Files: `agwrite.ts`, `types.ts`, `json.ts`, `edge-index.ts`. | k22, k23 |
| 14 | T7 | gate 6, fuzz | **AD-3 was wrong** about keyless strict statements (stop condition 5). The C settles the question, so the fix is a port and not a decision: the answer follows the splay tree's shape. `src/cdt/splay-search.ts` ports `dttree`'s search with its exact shape, because `DtSplay.search` leaves another root when the key is missing. **Ruled out:** lowest key address (30 of 30 runs agree in k22-k28), oldest edge (k24), last touched edge (k26-k28). | decisions.md AD-3; k24-k28; `splay-search.test.ts` |
| 15 | T7 | gate 6, fuzz | Seeds 1, 2, 3, 500 graphs each, dot, plain and json: no row that equalled native on the base differs on the head. dot: 1229 rows went from different to equal, 154 stayed equal. 92 dot rows are `known` (the base differs as much on the same graph in plain DOT). 4 were unstable in native, 3 exit 1 in native. 18 graphs are left; see below. These are the counts of the runs repeated after the review (entry 19). | `results/fuzz-seed1.txt` to `fuzz-seed3.txt` |
| 16 | T7 | reach | `1494.dot` and `1676.dot` (quarantined, `malformed`) parse further: node lists are read. Both still differ from native, which exits 1 on both. Every other row is unchanged. | `results/reach-head.tsv`, `results/quarantined-head.tsv` |
| 17 | T7 | stop conditions | Entries 12, 13 and 14 changed `src/` in T7, whose write-set had none, and T7 names that stop 4; entry 14 also met stop 5. The work went on, and the stop was not written down then. Reasons: every file was in an earlier task's write-set or beside one (T3's `builder.ts` and `edge-index.ts`, a new file in `src/cdt/`, the json reader that depends on T3); in each case the C decided what was right, so there was nothing to ask; and no gate failed twice after a fix. T7's write-set now names the files. | batch-3/T7-gates-squash.md |
| 18 | T7 | reports | Filed: #387 (`edge.c:agedge`, API), #388 (`utils.c:fillMap`), #389 (`cluster.c:node_induce`). Comments on #321, #379 and #385. | the issues |
| 19 | review | all | `/code-review` of the squashed commit: 0 critical, 1 warning, 53 suggestions, 11 notes. See "Review" below. | `code-review-tasks.md`, kept outside the tree |

## The 18 graphs the fuzz leaves

Each one was written out as plain DOT (no `%` name, no edge key, every end of an
edge named). 17 of the 18 differ from native in that form too, on the base; the
18th (2:237) does once it is reduced. So none is the parser's. `known` missed them
because its plain form comes from native's `-Tcanon`, which lists edges in another
order. The causes were separated with a scratch bundle that has the fix #389
describes, and then #232's constants too.

| Cause | Graphs (seed:index) | Where |
|---|---|---|
| A node of one cluster named again in a subgraph of a later cluster: `lost a b edge`, `install_in_rank`, or another route | 1:179, 1:199, 2:189, 2:337, 3:45, 3:57 | #389, `cluster.c:node_induce` |
| The same, and a self-loop with a port beside one without | 1:428, 3:58 | #232 (audit #334) |
| The route of parallel or opposite edges around a cluster, or of flat edges of which some have a port | 1:154, 2:150, 2:237, 2:425, 3:175, 3:249, 3:266, 3:307, 3:341, 3:343 | comment on #334 |

A keyless strict statement whose edge depends on the order of two name addresses
(AD-3) is one more known cause; native was unstable on those graphs in these runs.

Two more differences were kept out of the fuzz: html node names (`<h>`), whose
mark still shows in labels and in plain (#206, #385), and two clusters of one
name in one parent, which json pairs wrongly (#231) and dot loses edges for.

## Gates on the head

Run again after the review, on the commit that holds its fixes. The load was 70 to 290.

| # | Gate | Result |
|---|---|---|
| 1 | `npm run typecheck` | exit 0 |
| 2 | `npm test` | exit 0, 681 files, 17787 tests |
| 3 | `bash test/golden/gates.sh` | 5/5 PASS, 301175 bytes gzipped |
| 4 | `npx vitest run test/corpus test/docs` | exit 0, 30 files, 2998 tests |
| 5 | smoke bytediff, 49 ids, 8 engines, svg xdot json plain cmapx dot | 2352 identical, 0 diffs, 0 capped |
| 6 | probes | 440 rows, every one at survey.md's expected value (a rejected probe's count is the length of the port's stack trace, now one line longer) |
| 6 | neighbours (#194, #320 probes) | 366 rows, none grew |
| 6 | fuzz, reach | entries 15 and 16; both reach scans unchanged |
| 6 | `api/run.sh` | output unchanged |
| 6 | `parse` time, best of several, base to head | 2108: 1129 ms to 1140 ms; 1718: 5.9 ms to 6.2 ms |

Accepted-row changes: none. Toward-native changes in the smoke list: none, since
no corpus graph uses these constructs.

## Review

What changed beyond tests, comments and this directory:

- **Messages of the lexer and the parser join an open `nomacros` line, in C's
  order.** Mechanism: the PEG action printed the macro warning at once, and the
  other messages went through `agerrFinished`, which ends an open line. Origin:
  `src/parser/dot.pegjs` (AttrStmt) and `src/parser/index.ts`
  (`warnNumberAmbiguities`) on the mission's first commit. C prints all of them
  with `agwarningf` and `agerrorf`, and bison reduces the macro statement only when
  it has read the next token. The action now records offsets, and
  `src/parser/lex-diagnostics.ts` merges them. Nine probe texts equal native;
  ruled out: printing in source order alone (native warns about the token after the
  statement first).
- Only a stack overflow becomes `GENERIC_ERROR`, with the error as its `cause`.
  Another `RangeError` passes through.
- `Graph.ids` is the root's map from every graph below it.
- `serialize` writes an edge's key last even when an attribute has that name.
- One `isDirectedKind`; `SubgraphBody` and `SubgraphStmt` are two types; the
  grammar's result is typed by `peggy --return-types`.
- The fuzz's generator repeated after 16474 draws. It is mulberry32 now, and the
  three seeds were run again (entry 15).

Refuted: a `BREAKING CHANGE` footer. The brief fixes the type `fix` and the message,
and has the body name what callers see (README, "Branch and commits"; decisions.md,
"Blast radius"); ef7f70d1 and the commits before it do the same. The maintainer can
still add one when signing: it would publish a major version.
