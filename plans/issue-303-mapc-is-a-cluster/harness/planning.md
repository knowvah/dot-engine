# Planning measurements (2026-12-03, base `fa414155`)

All runs: carried 16.1.2 oracle
`~/git/sseely/graphviz-carried-1612/build/cmd/dot/dot`, `GVBINDIR=/tmp/ghl1612-carried-all`
(`config8` present), cwd `~/git/graphviz-16.1.2/tests` for corpus ids. Port
runs used the corpus workers (`test/corpus/render-one*.ts`). Scratch edits to
`src/` were reverted; the tree was clean afterwards.

## Baseline

| Gate | Result |
|---|---|
| `npm run typecheck` | exit 0 |
| `npm test` | 637 files, 16395 passed |
| `bash test/golden/gates.sh` | 5/5 PASS |

No `lint` script exists.

## Scratch candidate 1: import `isACluster` from `dot/rank.js` (rejected)

Adding `import { isACluster } from '../dot/rank.js'` to
`src/layout/fdp/cluster-edges.ts` made every corpus worker die at module load:

```
src/common/htmltable-emit-fill.ts:102
  pen: PenType.Solid, fill: FillType.None, penWidth: 1.0,
TypeError: Cannot read properties of undefined (reading 'Solid')
```

`cluster-edges.ts` is loaded early (via `src/gvc/layout-reset.ts`); pulling
`dot/rank.ts`'s import graph in from there closes an ESM cycle, and
`htmltable-emit-fill.ts` evaluates before the module that defines `PenType`.

## Scratch candidate 2: AD-1 (accepted)

`mapbool` moved to a new `src/common/map-bool.ts`, `isACluster` appended to
`src/common/clust-map.ts`, `dot/rank.ts` importing and re-exporting both, and
`mapc` as 16.1.2:

```ts
const g = cmap.get(n.name) ?? null;
if (g !== null && isACluster(g)) return g;
return null;
```

- `tsc --noEmit` exit 0; `npx vitest run`: 637 files, 16395 passed (no test
  asserted the old behaviour).
- `2717` (fdp): head xdot **byte-equal** to native's majority draw; head plain
  byte-equal to native's majority plain; head json equal to native's majority
  json at 0.01 after parsing (the worker's JSON layout differs, as on every
  row); head svg equal to native except the generator comment and the
  `<svg>` header wrapping (as on every row). cmapx: base == head (empty map,
  already conformant).
- `2841` (#224, fdp): xdot and cmapx, stdout and stderr, base == head.

## Native `2717` is nondeterministic

Two layouts, in every format sampled:

| format | draws | 290.12-high layout (majority) | 279.64-high layout |
|---|---|---|---|
| xdot | 20 + 6 | 15 + 6 | 5 + 0 |
| plain | 6 + 10 | 3 + 8 | 3 + 2 |
| json | 20 | 13 | 7 |
| svg | 12 | 12 | 0 |

Saved draws: [native-2717/](native-2717/). The port (with the fix) gives the
majority layout. The corpus walks already treat such rows: on a divergence
they draw the oracle 3 more times and mark the row `oracle-nondeterministic`,
never a regression (`test/corpus/oracle-nondeterminism.ts`). The old 16.1.1
oracle crashed (exit 139) on this input.

## Probes (unit-test expectations)

[probes/](probes/): six inputs, native `-Kfdp -Tplain` and `-Tdot` saved
beside each. Five native draws each were identical (deterministic).

| probe | shape | base port vs native | scratch head vs native |
|---|---|---|---|
| `cluster-true` | `subgraph g { cluster=true; a }  b -> g` | differs | equal |
| `case-prefix` | `subgraph Cluster_A { a }  b -> Cluster_A` | differs | equal |
| `root-default` | `graph [cluster=true]` then `subgraph g { a }  b -> g` | differs | equal |
| `both-ends` | `g` (`cluster=yes`) `-> CLUSTER_h` | differs | equal |
| `cluster-false` | `subgraph g { cluster=false; a }  b -> g` | equal | equal |
| `plain-subgraph` | `subgraph g { a }  b -> g` | equal | equal |

Added by the code review (head `2104df78` plus review fixes), each with five
identical native draws unless noted. `-Tplain` and stderr are native's:

| probe | shape | port vs native |
|---|---|---|
| `reuse-true` | `cluster=true` `g`; `b -> g` twice, `g -> b` | equal (plain, empty stderr) |
| `cycle-true` | `cluster=true` `g`; `g -> g` | layout differs (#224); native warns `cluster cycle g -- g not supported`, the port does not (#255) |
| `tail-member-true` | `cluster=true` `g { a }`; `a -> g` | layout differs (#224); native warns `tail node a inside head cluster g` (#255) |
| `head-member-true` | `cluster=true` `g { a }`; `g -> a` | layout differs (#224); native warns `head node a inside tail cluster g` (#255) |
| `nested-true` | `cluster=true` `g { h { a } }`, both `cluster=true`; `g -> h` | native warns `head cluster h inside tail cluster g`, then segfaults (exit 139), as it does with `cluster_g`/`cluster_h`; no native layout |
| `node-named-cluster` | `subgraph cluster_g { a }` and a node `cluster_g`, no edges | layout differs: the #224 signature with no edge at all, so independent of `mapc` |

## Reach

[reach-scan.mts](reach-scan.mts) parses every applicable manifest id with the
port and lists edge endpoints that name an `isACluster` subgraph. Base
result, [reach-base.jsonl](reach-base.jsonl):

- **changed** (16.1.1 and 16.1.2 `mapc` disagree): `2717` only (cluster
  `domestic_cats`).
- **guard** (cluster-edge endpoints mapped on both sides): `graphs-b145`,
  `graphs-fdp`.
- 994 scanned; `1411`, `imagepath_test-base`, `share-b545` fail to parse
  (no layout, unaffected).

Other ids with a `cluster=true` attribute but no edge to that cluster:
`2475_1`, `2475_2` (anonymous clusters), `2854_1`, `2855` (`group0`, no node
of that name).

`processClusterEdges` has one caller in the port, `src/layout/fdp/init.ts`
(C: `lib/fdpgen/fdpinit.c:90`), so only the fdp engine is reachable.
