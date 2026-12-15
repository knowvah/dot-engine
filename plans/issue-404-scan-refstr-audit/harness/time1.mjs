// SPDX-License-Identifier: EPL-2.0
// Issue #404: median of three parse + render(svg) timings of one file per bundle.
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
const [bundle, file] = process.argv.slice(2);
const mod = await import(pathToFileURL(bundle).href);
mod.agseterrf(() => 0);
const bytes = new Uint8Array(readFileSync(file));
const t = [];
for (let i = 0; i < 3; i++) { const s = performance.now(); mod.render(mod.parse(bytes), 'svg'); t.push(performance.now() - s); }
t.sort((a, b) => a - b);
console.log(file.split('/').pop(), bundle.split('/').pop(), t[1].toFixed(0));
