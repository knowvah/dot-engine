// SPDX-License-Identifier: EPL-2.0
// Code review: harness script imports Node built-ins (fs, child_process).
// Revisit if it is moved under src/ or included in a browser bundle.
// Planning reach scan for #302; see reach-instrument.md.
// args: bundle engine path id  -> prints one JSON row
import fs from 'node:fs';
const [bundle, engine, path, id] = process.argv.slice(2);
const m = await import(bundle);
const g = globalThis; g.__p302 = 0; g.__p302c = 0;
console.error = () => {}; console.warn = () => {};
let threw = null; const t0 = Date.now();
try { m.renderSvg(fs.readFileSync(path, 'latin1'), engine); } catch (e) { threw = String(e?.message ?? e).slice(0, 120); }
process.stdout.write(JSON.stringify({ id, engine, hit: g.__p302, caught: g.__p302c, threw, ms: Date.now() - t0 }) + '\n');
