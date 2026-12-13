// SPDX-License-Identifier: EPL-2.0
// Two port bundles against the carried oracle on seeded random graphs with nested clusters and
// rank sets, -Kdot -Tplain, under clusterrank=local, global and none. Run from the repo root:
//   node plans/issue-376-rankset-before-clusters/harness/port-fuzz.mjs <base.mjs> <head.mjs> [count=900]
// batch-3/T4-gates-and-finish.md, step 2, says how to build the two bundles.
// Prints the counts, then every graph on which the head differs from native:
//   REGRESS  the base equals native
//   CHANGED  the base differs from native too, but not as the head does
//   KNOWN    the base and the head give the same output
// with the first line of native's stderr, and HANG when the head reached the cap. Each bundle
// renders in a worker that is stopped at the cap, because a graph can hang the port (#377).
// Exits 1 on a REGRESS or on a head that hangs where the base does not, 2 when nothing can run.
// Result (2026-12-12, 900 graphs): base differs on 95, head on 70, REGRESS 0. See .agent-notes/issue-376.md.
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { Worker } from 'node:worker_threads';
import { ORACLE_DOT_BIN, ORACLE_GVBINDIR } from '../../../test/corpus/oracle-paths.mjs';
import { graphCount, nativePlain, randomGraphs, requireNative } from './random-graphs.mjs';

const CAP_MS = 30_000;
const HANG = 'HANG';
const OPTS = ['', 'clusterrank=global;', 'clusterrank=none;'];
const [basePath, headPath, countArg = '900'] = process.argv.slice(2);

/** Renders each message to plain; the port's own diagnostics are dropped. */
const WORKER = `
const { parentPort, workerData } = require('node:worker_threads');
console.warn = console.error = () => {};
import(workerData).then((bundle) => {
  parentPort.on('message', (src) => {
    let out;
    try { out = bundle.render(bundle.parse(src), 'plain', { engine: 'dot' }); }
    catch (e) { out = 'THROW ' + e.message; }
    parentPort.postMessage(out);
  });
  parentPort.postMessage('ready');
});`;

/** A function that renders with the bundle at `file`, or gives HANG at the cap. */
async function renderer(file) {
  const start = async () => {
    const w = new Worker(WORKER, { eval: true, workerData: pathToFileURL(path.resolve(file)).href });
    await new Promise((resolve, reject) => { w.once('message', resolve); w.once('error', reject); });
    return w;
  };
  let worker = await start();
  const plain = async (src) => {
    const out = await new Promise((resolve) => {
      const timer = setTimeout(() => resolve(HANG), CAP_MS);
      worker.once('message', (text) => { clearTimeout(timer); resolve(text); });
      worker.postMessage(src);
    });
    if (out === HANG) {
      await worker.terminate();
      worker = await start();
    }
    return out;
  };
  return { plain, stop: () => worker.terminate() };
}

function label(native, base, head) {
  if (base === native) return 'REGRESS';
  return base === head ? 'KNOWN' : 'CHANGED';
}

const count = graphCount(countArg);
if (path.resolve(basePath) === path.resolve(headPath)) {
  console.error('base and head are the same bundle');
  process.exit(2);
}
requireNative(ORACLE_DOT_BIN, ORACLE_GVBINDIR, CAP_MS);
const [base, head] = [await renderer(basePath), await renderer(headPath)];
const counts = { equal: 0, headDiffers: 0, baseDiffers: 0, regressed: 0, changed: 0, headHangs: 0, newHangs: 0, nativeDied: 0 };
const differing = [];
for (const src of randomGraphs(count, OPTS)) {
  const n = nativePlain(ORACLE_DOT_BIN, ORACLE_GVBINDIR, src, CAP_MS);
  if (n.died !== null) {
    counts.nativeDied++;
    continue;
  }
  const [b, h] = await Promise.all([base.plain(src), head.plain(src)]);
  if (b !== n.stdout) counts.baseDiffers++;
  if (h === n.stdout) {
    counts.equal++;
    continue;
  }
  counts.headDiffers++;
  const kind = label(n.stdout, b, h);
  if (kind === 'REGRESS') counts.regressed++;
  if (kind === 'CHANGED') counts.changed++;
  if (h === HANG) counts.headHangs++;
  if (h === HANG && b !== HANG) counts.newHangs++;
  differing.push(`${kind}${h === HANG ? ` ${HANG}` : ''} | ${n.stderr.split('\n')[0]} | ${src}`);
}
console.log(counts);
console.log(differing.join('\n'));
await Promise.all([base.stop(), head.stop()]);
process.exitCode = counts.regressed > 0 || counts.newHangs > 0 ? 1 : 0;
