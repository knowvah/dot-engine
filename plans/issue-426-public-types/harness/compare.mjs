// SPDX-License-Identifier: EPL-2.0
// Output AND messages of two bundles over the oracle's test graphs, in-process.
// bytediff.ts compares output only for each job in its own process; this one
// also compares the text and order of the warnings: those agseterrf receives, and
// those that a few layout files write to the console directly.
//
// Usage: node compare.mjs <base.mjs> <head.mjs> <shard> <shards> [maxBytes=12000] [seconds=50] [minBytes=0]
// Exits 1 on a difference, and 2 when the time budget left files unrendered:
// run those again with more shards. An unfinished shard is not a pass. Exits 3
// when the comparison itself failed: a bundle or a graph does not load, or every
// render threw. `errors` counts the renders that threw in both bundles.
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { ORACLE_CORPUS_ROOT } from '../../../test/corpus/oracle-paths.mjs';

const [baseFile, headFile, shard, shards, maxBytes = '12000', seconds = '50', minBytes = '0'] = process.argv.slice(2);
const FORMATS = ['svg', 'xdot', 'json', 'plain', 'cmapx', 'dot', 'imap'];

function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((x) => {
    const p = path.join(dir, x.name);
    if (x.isDirectory()) return walk(p);
    return /\.(gv|dot)$/.test(x.name) ? [p] : [];
  });
}

function run(bundle, src, format) {
  const messages = [];
  bundle.agseterrf((m) => { messages.push(m); return 0; });
  const { warn, error } = console;
  console.warn = console.error = (...args) => { messages.push(`${args.join(' ')}\n`); };
  let out;
  let threw = false;
  try {
    out = bundle.render(bundle.parse(src), format, { engine: 'dot' });
  } catch (e) {
    threw = true;
    out = `ERR ${e.name} ${e.code} ${e.message}`;
  } finally {
    Object.assign(console, { warn, error });
  }
  return { threw, text: `${out}\n##${messages.join('')}` };
}

process.on('uncaughtException', (e) => { console.error(e); process.exit(3); });
const files = walk(ORACLE_CORPUS_ROOT)
  .map((name) => ({ name, src: new Uint8Array(fs.readFileSync(name)) }))
  .filter(({ src }) => src.length >= Number(minBytes) && src.length < Number(maxBytes))
  .sort((a, b) => (a.name < b.name ? -1 : 1))
  .filter((_, i) => i % Number(shards) === Number(shard));
if (files.length === 0) throw new Error(`no graphs under ${ORACLE_CORPUS_ROOT}`);
const base = await import(pathToFileURL(path.resolve(baseFile)).href);
const head = await import(pathToFileURL(path.resolve(headFile)).href);
const start = Date.now();
const diffs = [];
const skipped = [];
let renders = 0;
let errors = 0;
for (const { name, src } of files) {
  if (Date.now() - start > Number(seconds) * 1000) { skipped.push(name); continue; }
  for (const format of FORMATS) {
    renders++;
    const [a, b] = [run(base, src, format), run(head, src, format)];
    if (a.threw && b.threw) errors++;
    if (a.text !== b.text) diffs.push(`${name} ${format}`);
  }
}
console.log(JSON.stringify({ shard, files: files.length, renders, errors, skipped, diffs }, null, 1));
if (renders > 0 && errors === renders) throw new Error('every render threw: nothing was compared');
process.exitCode = diffs.length > 0 ? 1 : skipped.length > 0 ? 2 : 0;
