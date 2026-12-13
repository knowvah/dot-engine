// SPDX-License-Identifier: EPL-2.0
// Can native still print "was already in a rankset"? Seeded random graphs with nested clusters
// and rank sets, under five graph settings, through one native build:
//   node warning-fuzz.mjs <dot binary> <GVBINDIR> [count=1500]
// Planning result (2026-12-12, 1500 graphs): pristine 16.1.3: 111 graphs warn, 9 die on a
// signal; the carried build: 0 warn, 2 die. Repeated at execution with the same counts.
// `rendered` is the number of graphs with output: a build that renders none proves nothing.
import { graphCount, nativePlain, randomGraphs, requireNative } from './random-graphs.mjs';

const CAP_MS = 20_000;
const OPTS = ['', 'newrank=true;', 'clusterrank=global;', 'clusterrank=none;', 'pack=true;'];
const [dot, gvbindir, countArg = '1500'] = process.argv.slice(2);
const graphs = graphCount(countArg);
requireNative(dot, gvbindir, CAP_MS);

const counts = { graphs, rendered: 0, warned: 0, signals: 0, timeouts: 0 };
for (const src of randomGraphs(graphs, OPTS)) {
  const x = nativePlain(dot, gvbindir, src, CAP_MS);
  if (x.died !== null) {
    counts[x.died === 'TIMEOUT' ? 'timeouts' : 'signals']++;
    console.log(x.died, src);
  } else if (x.stdout !== '') counts.rendered++;
  if (x.stderr.includes('already in a rankset')) {
    counts.warned++;
    console.log(src);
  }
}
console.log(counts);
