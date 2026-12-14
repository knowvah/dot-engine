// SPDX-License-Identifier: EPL-2.0
// Issue #321: corpus inputs whose parse can reach a changed branch.
//   node reach.mjs <bundle.mjs> <tests-dir> > reach.tsv
// One row per input: reason(s), path relative to <tests-dir>. Reasons:
//   parse-error  the bundle's parser rejects it (a node list is one cause)
//   percent      a node, subgraph or edge key starts with %
//                (nodes: on the base bundle only; the head names them %<id>)
//   key          an edge (or an `edge [...]` default) has a `key`: Edge.name on the
//                head bundle, an attribute on the base
//   strict-port  strict undirected graph with a port on an edge
//   concat       `+` between two strings, one of them html
//   gname        \G in a graph with no name
// Inputs over MAX_BYTES are listed as too-large and not parsed. Each parse runs
// in its own process, so a slow one ends at PARSE_TIMEOUT_MS as `timeout`.
import { spawnSync } from 'node:child_process';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { pathToFileURL } from 'node:url';

const MAX_BYTES = 4_000_000;
const PARSE_TIMEOUT_MS = 120_000;

function* dots(dir) {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) yield* dots(p);
    else if (/\.(gv|dot)$/.test(e.name)) yield p;
  }
}

function* graphs(g) {
  yield g;
  for (const s of g.subgraphs.values()) yield* graphs(s);
}

function reasons(g, text) {
  const r = new Set();
  const all = [...graphs(g)];
  const local = (s) => s.replace(/^\u0001/, '').startsWith('%');
  if ([...g.nodes.keys()].some(local)) r.add('percent');
  if (/subgraph\s+"%/.test(text)) r.add('percent');
  const keys = g.edges.map((e) => (e.name !== '' ? e.name : e.attrs.get('key'))).filter((k) => k !== undefined);
  if (all.some((x) => x.edgeDefaults.has('key')) || keys.length > 0) r.add('key');
  if (keys.some(local) || /\bkey\s*=\s*["<]%/.test(text)) r.add('percent');
  if (g.kind === 'strict-undirected'
    && g.edges.some((e) => e.attrs.has('tailport') || e.attrs.has('headport'))) r.add('strict-port');
  if (/>\s*\+\s*["<]|"\s*\+\s*</.test(text)) r.add('concat');
  if (g.anonymous && text.includes('\\G')) r.add('gname');
  return [...r];
}

const [bundle, root, child] = process.argv.slice(2);
if (bundle === '--child') {
  const m = await import(pathToFileURL(root).href);
  m.agseterrf(() => 0);
  console.error = () => {};
  const buf = readFileSync(child);
  let out;
  try { out = reasons(m.parse(new Uint8Array(buf)), buf.toString('latin1')); } catch { out = ['parse-error']; }
  process.stdout.write(out.join(','));
} else {
  for (const f of [...dots(root)].sort()) {
    const rel = relative(root, f);
    if (statSync(f).size > MAX_BYTES) { console.log(`too-large\t${rel}`); continue; }
    const r = spawnSync(process.execPath, [process.argv[1], '--child', bundle, f],
      { encoding: 'utf8', timeout: PARSE_TIMEOUT_MS });
    if (r.signal) console.log(`timeout\t${rel}`);
    else if (r.status !== 0) console.log(`failed\t${rel}`);
    else if (r.stdout !== '') console.log(`${r.stdout}\t${rel}`);
  }
}
