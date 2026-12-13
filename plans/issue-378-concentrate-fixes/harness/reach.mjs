// SPDX-License-Identifier: EPL-2.0
// AD-4 evidence, kept for the record: how often the generated graphs of concentrate-fuzz.mjs reach
// the dead-end close of make_regular_edge and conc_slope's empty-list fallbacks.
// It needs a bundle whose src/ counts them: `isChainDeadEnd` (edge-route-chain.ts) adds 1 to
// globalThis.CNT.dead when it is true, `concSlope` (splines-path-shared.ts) adds 1 to CNT.in0 and
// CNT.out0 when cntIn and cntOut are 0.
//   node plans/issue-378-concentrate-fixes/harness/reach.mjs <counting-bundle.mjs> [count=6000]
// Result at planning (6000 graphs): base dead 7, out0 177, in0 0; prototype 0, 0, 0.
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const [bundlePath, countArg = '6000'] = process.argv.slice(2);
// Code review: this slice of concentrate-fuzz.mjs is found by the text markers 'const OPTS' and
// 'const bundles', so renaming either breaks it. Revisit if concentrate-fuzz.mjs is edited or
// reach.mjs is reused: move graph() into a shared module then.
const fuzz = fs.readFileSync('plans/issue-378-concentrate-fixes/harness/concentrate-fuzz.mjs', 'utf8');
const body = fuzz.slice(fuzz.indexOf('const OPTS'), fuzz.indexOf('const bundles'));
const graph = new Function(`const SEED = 99; const process = { env: {} }; ${body}; return graph;`)();
console.warn = console.error = () => {};
const bundle = await import(pathToFileURL(path.resolve(bundlePath)).href);
const hits = { dead: 0, in0: 0, out0: 0 };
let threw = 0;
for (let i = 0; i < Number(countArg); i++) {
  globalThis.CNT = { dead: 0, in0: 0, out0: 0 };
  try {
    bundle.render(bundle.parse(graph(i)), 'plain', { engine: 'dot' });
  } catch {
    // a graph the port cannot draw still counts what it reached before the throw
    threw++;
  }
  for (const k of Object.keys(hits)) if (globalThis.CNT[k] > 0) hits[k]++;
}
console.log({ ...hits, threw });
