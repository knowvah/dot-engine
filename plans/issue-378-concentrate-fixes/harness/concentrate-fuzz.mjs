// SPDX-License-Identifier: EPL-2.0
// Two port bundles against the carried oracle on seeded random graphs with concentrate=true,
// record and compass ports, repeated and opposite edges, clusters and rank sets, -Tplain.
//   node plans/issue-378-concentrate-fixes/harness/concentrate-fuzz.mjs <base.mjs> <head.mjs> [count=900] [engine=dot]
// Run from the repo root. Prints the counts, then every graph on which the head differs from native:
//   REGRESS  the base equals native
//   CHANGED  the base differs from native too, but not as the head does
//   KNOWN    the base and the head give the same output
// FUZZ_CONC=false leaves concentrate out, to fuzz the shared clipping and cluster code without it.
// Each bundle renders in its own worker, which is replaced when one render takes longer than CAP_MS;
// that graph counts as `THROW no result`. Exits 1 on a REGRESS, 2 when native does not render or
// fails on more than MAX_NATIVE_FAILED of the graphs.
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { Worker } from 'node:worker_threads';
import { ORACLE_DOT_BIN, ORACLE_GVBINDIR, ORACLE_GVBINDIR_ALL } from '../../../test/corpus/oracle-paths.mjs';

const CAP_MS = 30_000;
const SEED = 11;
const MAX_NATIVE_FAILED = 0.05;
const [basePath, headPath, countArg = '900', engine = 'dot'] = process.argv.slice(2);
const GVBINDIR = engine === 'dot' ? ORACLE_GVBINDIR : ORACLE_GVBINDIR_ALL;
const OPTS = ['', 'ordering=out;', 'splines=line;', 'splines=polyline;', 'rankdir=LR;', 'splines=ortho;', 'newrank=true;'];
const CONC = process.env.FUZZ_CONC === 'false' ? '' : 'concentrate=true;';

let seed = SEED;
/** mulberry32: an LCG in doubles loses bits and repeats graphs. */
const r = (n) => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) % n;
};
const NODES = 'abcdefR';
const COMPASS = [':n', ':s', ':e', ':w'];
/** An edge end: R is a record node with three fields, the others may have a compass port. */
function end() {
  const n = NODES[r(NODES.length)];
  if (n === 'R') return r(4) === 0 ? n : `R:p${r(3)}`;
  return r(5) === 0 ? n + COMPASS[r(4)] : n;
}
function edges() {
  const [t, h] = [end(), end()];
  const k = r(8);
  if (k < 2) return `${t}->${h};${t}->${h};`;
  if (k === 2) return `${t}->${h};${h}->${t};`;
  if (k === 3) return `${t}->${h}[label=x];`;
  return `${t}->${h};`;
}
function graph(i) {
  let o = `digraph G{${CONC}${OPTS[i % OPTS.length]}R[shape=record,label="<p0>x|<p1>yy|<p2>z"];`;
  for (let n = 4 + r(6); n > 0; n--) o += edges();
  if (r(3) > 0) o += `subgraph cluster_0{${NODES[r(7)]};${r(2) ? `subgraph cluster_1{${NODES[r(7)]}}` : ''}}`;
  if (r(3) === 0) o += `subgraph cluster_2{${NODES[r(7)]};${NODES[r(7)]}}`;
  if (r(3) === 0) o += `{rank=${['source', 'sink', 'same'][r(3)]};${NODES[r(7)]}}`;
  return `${o}}`;
}

const bundles = [basePath, headPath].map((p) => ({ url: pathToFileURL(path.resolve(p)).href, worker: null }));
const WORKER = `
const { parentPort, workerData } = require('node:worker_threads');
console.warn = console.error = () => {};
const bundle = import(workerData.url);
parentPort.on('message', async (src) => {
  const { parse, render } = await bundle;
  try {
    parentPort.postMessage(render(parse(src), 'plain', { engine: workerData.engine }));
  } catch (e) {
    parentPort.postMessage('THROW ' + e.message);
  }
});`;
/** Render in the bundle's worker; a worker that gives no answer in CAP_MS is dropped. */
function port(bundle, src) {
  bundle.worker ??= new Worker(WORKER, { eval: true, workerData: { url: bundle.url, engine } });
  const { worker } = bundle;
  return new Promise((resolve, reject) => {
    const settle = (done, value) => {
      clearTimeout(timer);
      // by name: Worker's own newListener hook must stay, or the next answer never arrives
      worker.removeAllListeners('message');
      worker.removeAllListeners('error');
      done(value);
    };
    const timer = setTimeout(() => {
      bundle.worker = null;
      void worker.terminate();
      settle(resolve, `THROW no result in ${CAP_MS} ms`);
    }, CAP_MS);
    worker.once('message', (out) => settle(resolve, out));
    worker.once('error', (e) => settle(reject, e));
    worker.postMessage(src);
  });
}
function native(src) {
  return spawnSync(ORACLE_DOT_BIN, [`-K${engine}`, '-Tplain'], { input: src, encoding: 'latin1', timeout: CAP_MS, env: { ...process.env, GVBINDIR } });
}
if (!native('digraph G{a->b}').stdout?.startsWith('graph ')) {
  process.stderr.write('native does not render\n');
  process.exit(2);
}
const counts = { engine, graphs: Number(countArg), equal: 0, headDiffers: 0, baseDiffers: 0, changedOutput: 0, REGRESS: 0, CHANGED: 0, KNOWN: 0, nativeFailed: 0 };
const differing = [];
for (let i = 0; i < Number(countArg); i++) {
  const src = graph(i);
  const n = native(src);
  if (n.status !== 0) {
    counts.nativeFailed++;
    continue;
  }
  const [b, h] = await Promise.all(bundles.map((bundle) => port(bundle, src)));
  if (b !== n.stdout) counts.baseDiffers++;
  if (b !== h) counts.changedOutput++;
  if (h === n.stdout) {
    counts.equal++;
    continue;
  }
  counts.headDiffers++;
  const kind = b === n.stdout ? 'REGRESS' : b === h ? 'KNOWN' : 'CHANGED';
  counts[kind]++;
  differing.push(`${kind} ${h.startsWith('THROW') ? h.slice(0, 80) : ''} | ${src}`);
}
console.log(counts);
console.log(differing.sort().reverse().join('\n'));
await Promise.all(bundles.map(({ worker }) => worker?.terminate()));
if (counts.nativeFailed > counts.graphs * MAX_NATIVE_FAILED) {
  process.stderr.write(`native failed on ${counts.nativeFailed} of ${counts.graphs} graphs\n`);
  process.exitCode = 2;
}
if (counts.REGRESS > 0) process.exitCode = 1;
