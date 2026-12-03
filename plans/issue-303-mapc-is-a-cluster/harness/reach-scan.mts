// SPDX-License-Identifier: EPL-2.0
//
// Issue #303 reach scan. 16.1.2's mapc (lib/common/utils.c:767) returns
// findCluster(cmap, agnameof(n)) when that graph is_a_cluster; 16.1.1 tested
// startswith(agnameof(n), "cluster") first. fdp's cluster map holds only
// is_a_cluster subgraphs (lib/fdpgen/layout.c:mkClusters), so the two differ
// exactly when an edge endpoint shares its name with a cluster whose name
// does not start with the lowercase "cluster" (a `cluster=true` attribute,
// declared or inherited, or a case-variant prefix). This finds those ids
// statically with the port's parser; it renders nothing.
//
//   npx tsx plans/issue-303-mapc-is-a-cluster/harness/reach-scan.mts <out.jsonl>
//
// Reads test/corpus/corpus-manifest.json (applicable ids) under the oracle's
// corpus root. One line per id that reaches the change, then the guard ids
// (cluster-edge endpoints mapc maps on both sides), then a summary line.

import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { ORACLE_CORPUS_ROOT } from '../../../test/corpus/oracle-paths.mjs';
import { parse } from '../../../src/parser/index.js';
import type { Graph } from '../../../src/model/graph.js';
import { isACluster } from '../../../src/layout/dot/rank.js';

interface ManifestEntry { id: string; path: string; status: string }

const out = process.argv[2];
if (!out) {
  process.stderr.write('usage: reach-scan.mts <out.jsonl>\n');
  process.exit(2);
}

/** Every subgraph below g, preorder (mkClusters visits them all). */
function allSubgraphs(g: Graph, acc: Graph[]): Graph[] {
  for (const sg of g.subgraphs.values()) {
    acc.push(sg);
    allSubgraphs(sg, acc);
  }
  return acc;
}

/**
 * Cluster names used as an edge endpoint: `changed` are those on which the
 * 16.1.1 and 16.1.2 mapc disagree; `all` are every cluster-edge endpoint (the
 * regression-guard set: mapc maps them on both sides).
 */
function reached(g: Graph): { changed: string[]; all: string[] } {
  const endpoints = new Set<string>();
  for (const e of g.edges) {
    endpoints.add(e.tail.name);
    endpoints.add(e.head.name);
  }
  const changed = new Set<string>();
  const all = new Set<string>();
  for (const sg of allSubgraphs(g, [])) {
    if (!isACluster(sg) || !endpoints.has(sg.name)) continue;
    all.add(sg.name);
    if (!sg.name.startsWith('cluster')) changed.add(sg.name);
  }
  return { changed: [...changed], all: [...all] };
}

const manifest = JSON.parse(
  readFileSync('test/corpus/corpus-manifest.json', 'utf8'),
) as ManifestEntry[];
const lines: string[] = [];
const guard: string[] = [];
let scanned = 0;
const failed: string[] = [];
for (const m of manifest) {
  if (m.status !== 'applicable') continue;
  scanned++;
  let g: Graph;
  try {
    g = parse(readFileSync(join(ORACLE_CORPUS_ROOT, m.path)));
  } catch {
    failed.push(m.id);
    continue;
  }
  const r = reached(g);
  if (r.changed.length > 0) lines.push(JSON.stringify({ id: m.id, clusters: r.changed }));
  else if (r.all.length > 0) guard.push(m.id);
}
const nReached = lines.length;
lines.push(JSON.stringify({ guard }));
lines.push(JSON.stringify({ summary: { scanned, reached: nReached, guard: guard.length, parseFailed: failed } }));
writeFileSync(out, `${lines.join('\n')}\n`);
process.stdout.write(`${lines.join('\n')}\n`);
