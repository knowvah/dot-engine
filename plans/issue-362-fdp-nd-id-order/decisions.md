<!-- SPDX-License-Identifier: EPL-2.0 -->

# Decisions: issue #362

## Auto-confirmed (unattended)

Planned with `/plan-mission --unattended #362`. Each decision below is the planner's
recommendation, taken without a maintainer present. The rejected options and the evidence
are kept so the decision can be audited. A maintainer ruling on #362 overrides any of them.

### AD-1: no ordering change

- **Question:** does the port's `.id` follow C's `ND_id` in `deriveGraph`, port nodes
  included?
- **Decision:** yes, whenever the derived node names are distinct. Change comments and
  tests only.
- **Evidence:** C assigns `ND_id(dn) = id++` right after each `mkDeriveNode`, starting at
  0: clusters in `GD_clust` order (`layout.c:402`), then real nodes in `agfstnode` order,
  skipping cluster nodes (`:428`), then port nodes (`:488`). The port's `mkDeriveNode`
  (`derive.ts:67` (base `c19685d7`; `:74` on the head)) sets `.id = dg.nodes.size` and inserts the node. It is called in the
  same order: `deriveClusterNodes` (`GD_clust`), `deriveRealNodes` (`nodesInSeq`, the
  `agfstnode` order, skipping `clustnode`), then `derivePorts`. So with distinct names,
  `.id` is the count of nodes created before it, and that is C's `id`. The three
  comparisons are `derive.ts:191` (base; `:201` on the head) (edge and port orientation, one helper) and
  `ports.ts:112`. `comp.ts` marks by `.id`, as `comp.c` marks by `ND_id`.
  Measurements are under [Planning evidence](#planning-evidence).
- **Rejected:** a separate `ND_id` field on derived nodes (`info.id`), set by a counter.
  With distinct names it always equals `.id`, so it adds state with no observable effect.
  The case where the two differ is AD-2's.
- **Context / Decision / Consequences:** 16.1.3 makes fdp's order explicit. The port
  already models it by creation order, so the change is documentation and pinning tests.
  A future change to `mkDeriveNode` must keep `.id` equal to the creation count.

### AD-2: the name-collision case stays with #224

- **Question:** C's `mkDeriveNode` calls `agnode(dg, name, 1)`. When a name repeats, it
  returns the existing node, and `ND_id = id++` then reassigns that node's id. The port
  always builds a new `Node`, so there `.id` does not follow `ND_id`. Fix it here?
- **Options:**
  - A: fix in #362. Make `mkDeriveNode` find-or-create, give derived nodes C's counter,
    and reset dndata on reuse.
  - B: report it to #224 (a node and a cluster of the same name, corpus 2841, 2768*,
    2769*), which audit #332 owns, with the probes and the experiment result.
- **Decision:** B.
- **Evidence:** a planning experiment applied A to the base (reverted, not committed).
  It did not reach native on either #224 repro
  (`harness/evidence/r224.gv`, `r224b.gv`): r224 unchanged, r224b moved but still 8 of 8
  lines different. On reuse, C's `agbindrec` keeps the existing `Agnodeinfo_t`, including
  `ND_clust`, and only `ND_alg` and `ND_pos` are reallocated (`layout.c:181-183`). So a
  reused derived node keeps its cluster. The port has no such
  split between node info and fdp data. Following that through `deriveGraph`,
  `expandCluster` and `evalPositions` is the #224 mission, and #332's text says its
  audit resolves #224. The queue rule takes a defect into the mission only when its fix
  is in the mission's write-set. A, done in part, changes output without reaching native
  (r224b), which gate 5 forbids.
- **Context / Decision / Consequences:** #362 closes on the distinct-name path. #224 gets
  the mechanism, the experiment and the probes, and #332 gets a checklist line.

### AD-3: `portName` as a named function on `ND_id`

- **Question:** `derivePort` builds C's `portName` inline from the endpoints' `.id`
  (`derive.ts:245` (base; `portName`, `:253`, on the head)). C prints `ND_id(t)` and `ND_id(h)` (`layout.c:280`), which for real
  nodes is `fdpinit.c:101`'s `agfstnode` index, `info.id` in the port (`init.ts:68`).
  Change it?
- **Options:** A: leave it as is, and only fix the `@see`. B: extract
  `portName(g, p)` with `@see lib/fdpgen/layout.c:portName`, printing `info.id`.
- **Decision:** B. #332's inventory lists `portName` as untraced, and the port keeps C's
  function boundaries. The name is only a key in `dg.nodes`. No output prints it, and
  `AGSEQ(e)` makes it unique per edge, so output cannot change. Gates 5 and 6 check that.
- **Rejected:** A leaves `portName` untraced and prints a value C does not print.

### AD-4: test vehicle

- **Decision:** unit tests in `src/layout/fdp/derive.branch.test.ts` cover id
  assignment and orientation. `src/layout/fdp/fdp-head-parity.test.ts` pins `2879.dot`
  with its native 16.1.3 `-Tplain` positions (`harness/2879.native.plain`, 5 digits),
  written inline as that file does, and adds a test that three renders in one process
  give identical output. C's fix is about determinism, and the port's module statics
  persist across renders (follow-up 42).
- **Rejected:** a golden manifest entry with an svg ref. fdp goldens are scored at the
  iterative tolerance class, which is looser than the positions test. A corpus entry is
  #357's (AD-5).
- **No red step:** the tests pin behaviour that is already correct. Journal that.

### AD-5: #357 admits 2879 to the corpus

`2879.dot` is `pending-input` in `test/corpus/corpus-manifest.json` (quarantined with the
other inputs 16.1.3 added). #357 is the open issue that admits them, so this mission
leaves the manifest alone.

## Planning evidence

Measured at the base `c19685d7`, bundle from `npm run build:js`, oracle the carried
16.1.3 build with `/tmp/ghl1613-carried-all`:

| Input | Result |
|---|---|
| `tests/2879.dot` | plain 0 line diffs; json 0 structural diffs (`harness/compare.mjs`) |
| `tests/2879.dot` native | 30/30 identical `-Tjson`; 5/5 identical `-Tplain`; carried 16.1.2 also gave 12/12 identical plain on this machine |
| `tests/2717.dot`, `tests/share/b124.gv` | plain and json 0 diffs |
| corpus registry | `2717` fdp `pass` (`parity-fdp.jsonl`); `2621` engine `diverged` 80517 (A1 drift, accepted in json and map); `1436` `diverged` 528 (#211); `2768`/`2769` diverged (#224) |
| #356 comment | `1652`, `2108`, `2371`, `2475_2` pass; `2475_1` drift-exonerated; json `2108`, `2475_2`, `share-b124` conformant |
| `evidence/collide.gv` (cluster plus an edge to its name) | port equals native |
| `evidence/r224.gv`, `r224b.gv` (node named as a cluster) | port differs from native (#224) |
| `evidence/dupclust.gv` (two sibling `cluster_a`) | native exit 139 (`layout` → `agedge` → `installedge`); port throws `fdp getEdgeList: 1 edges vs deg 2`; both warn `Two clusters named cluster_a` |

`git -C ~/git/graphviz-16.1.3 show eb0eda57c` changes four lines of `layout.c`, the three
comparisons and the `genPorts` comment. Nothing else in fdp changed order.

## Operational readiness

- **Observability:** N/A. A library port with no runtime operations added.
- **Rollback:** reversible: revert the squashed commit. No data or API change.
- **Scalability:** unchanged. `portName` does the same string work.
- **On-call:** N/A.
- **Backwards compatibility:** no public API or output change.
