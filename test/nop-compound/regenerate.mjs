// SPDX-License-Identifier: EPL-2.0
// Rewrites expected.json: what native draws and prints for the graphs in graphs/ with
// `neato -n`, its nop engines, and fdp's splines=compound. Run it by hand after changing a
// graph or moving the oracle:
//
//   node test/nop-compound/regenerate.mjs
//
// CI only reads expected.json, so it needs no Graphviz.
//
// Left out, as native has no answer: `ratio` with edge labels under -n2 (it reads labels it
// has freed), and a compound edge that starts inside another node (it never ends).
import { spawnSync } from 'node:child_process';
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ORACLE_DOT_BIN, ORACLE_GVBINDIR_ALL } from '../corpus/oracle-paths.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const read = (graph) => readFileSync(join(HERE, 'graphs', `${graph}.gv`), 'utf8');

function native(graph, engine, flags) {
  const run = spawnSync(ORACLE_DOT_BIN, [`-K${engine}`, ...flags, '-Tsvg'], {
    input: read(graph), encoding: 'utf8', timeout: 20_000, env: { ...process.env, GVBINDIR: ORACLE_GVBINDIR_ALL },
  });
  if (run.status !== 0 && run.status !== 1) throw new Error(`${graph} ${engine} ${flags}: native ended with ${run.signal ?? run.status}`);
  return { graph, engine, messages: run.stderr.trim(), svg: run.stdout };
}

const ALL_LEVELS = new Set(['plain', 'some', 'two', 'hand', 'shifted', 'rl-2']);
const graphs = readdirSync(join(HERE, 'graphs')).map((file) => file.replace(/\.gv$/, '')).sort();
const [compound, given] = [true, false].map((is) => graphs.filter((name) => name.startsWith('compound-') === is));

const cases = [
  ...given.flatMap((graph) => (ALL_LEVELS.has(graph) ? [1, 2, 3] : [2]).map((nop) => ({ nop, ...native(graph, 'neato', [`-n${nop}`]) }))),
  ...['nop', 'nop1', 'nop2'].map((engine) => native('some', engine, [])),
  ...compound.map((graph) => native(graph, 'fdp', [])),
];
writeFileSync(join(HERE, 'expected.json'), `[\n${cases.map((c) => JSON.stringify(c)).join(',\n')}\n]\n`);
