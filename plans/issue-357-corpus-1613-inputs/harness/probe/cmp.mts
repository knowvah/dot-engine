// SPDX-License-Identifier: EPL-2.0
// Issue #357, T2: native carried 16.1.3 against a port bundle, line by line, for
// quick reduction of a divergence. Run in place, with port.mjs (a copy of
// dist/index.js after npm run build:js) beside this file:
//   node cmp.mts <engine> <fmt> <dot-text-or-@file>...   (SHOW=1 prints both)
import { readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { ORACLE_DOT_BIN, defaultGvbindir } from '../../../../test/corpus/oracle-paths.mjs';
import { parse, render } from './port.mjs';
const [engine, fmt, ...srcs] = process.argv.slice(2);
for (const s0 of srcs) {
  const src = s0.startsWith('@') ? readFileSync(s0.slice(1), 'utf8') : s0;
  const n = spawnSync(ORACLE_DOT_BIN, [`-K${engine}`, `-T${fmt}`], { input: src, encoding: 'utf8', env: { ...process.env, GVBINDIR: defaultGvbindir(engine) } });
  let p;
  const ce = console.error, cw = console.warn; console.error = () => {}; console.warn = () => {};
  try { p = render(parse(src), fmt, { engine: engine }) as string; } catch (e) { p = 'THROW ' + e.message; }
  console.error = ce; console.warn = cw;
  const nl = n.stdout.split('\n'), pl = p.split('\n');
  // every line index either output has, so extra port lines count too
  const diff = Array.from({ length: Math.max(nl.length, pl.length) }, (_, i) => i)
    .filter((i) => nl[i] !== pl[i]);
  console.log(diff.length === 0 ? 'EQ  ' : `DIFF(${diff.length})`, JSON.stringify(src));
  if (diff.length && process.env.SHOW) { console.log(' N:', n.stdout); console.log(' P:', p); }
}
