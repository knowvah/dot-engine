// SPDX-License-Identifier: EPL-2.0
// Rewrites expected.json: what native writes for the graphs in graphs/, which use
// labelaligned, center and xdotversion, and what it writes with -y. Run it by hand after
// changing a graph or moving the oracle:
//
//   node test/render-attributes/regenerate.mjs
//
// CI only reads expected.json, so it needs no Graphviz.
import { spawnSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ORACLE_DOT_BIN, ORACLE_GVBINDIR_ALL } from '../corpus/oracle-paths.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));

function native({ graph, version, engine = 'dot', format, yInvert = false }) {
  const text = readFileSync(join(HERE, 'graphs', `${graph}.gv`), 'utf8');
  const input = version === undefined ? text : text.replace('xdotversion=none', `xdotversion="${version}"`);
  const run = spawnSync(ORACLE_DOT_BIN, [`-K${engine}`, ...(yInvert ? ['-y'] : []), `-T${format}`], {
    input, encoding: 'utf8', timeout: 20_000, env: { ...process.env, GVBINDIR: ORACLE_GVBINDIR_ALL },
  });
  if (run.status !== 0) throw new Error(`${graph} ${format}: native ended with ${run.signal ?? run.status}`);
  return { graph, version, engine, format, yInvert, messages: run.stderr.trim(), output: run.stdout };
}

const ENGINES = ['dot', 'neato'];
const FORMATS = ['svg', 'dot', 'xdot', 'json', 'plain', 'plain-ext', 'imap', 'cmapx'];
const VERSIONS = ['1.0', '1.2', '1.4', '1.5', '1.6', '1.8', '123456'];

const cases = [
  ...['aligned', 'aligned-ortho'].flatMap((graph) => ENGINES.map((engine) => ({ graph, engine, format: 'svg' }))),
  ...[1, 2, 3, 4].flatMap((n) => ['svg', 'cmapx'].map((format) => ({ graph: `center-${n}`, format }))),
  ...VERSIONS.flatMap((version) => ['xdot', 'json'].map((format) => ({ graph: 'fills', version, format }))),
  ...FORMATS.map((format) => ({ graph: 'fills', format, yInvert: true })),
  ...['dot', 'xdot', 'plain'].map((format) => ({ graph: 'aligned', engine: 'neato', format, yInvert: true })),
];
writeFileSync(join(HERE, 'expected.json'), `[\n${cases.map((c) => JSON.stringify(native(c))).join(',\n')}\n]\n`);
