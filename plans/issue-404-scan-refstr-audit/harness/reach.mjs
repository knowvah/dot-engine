// SPDX-License-Identifier: EPL-2.0
// Issue #404: corpus ids whose input can reach scan.l's byte rules or the html flag.
//   node reach.mjs <bundle.mjs> > reach.tsv
// One row per manifest id: reason(s), id, engine. Reasons:
//   bom        the bytes EF BB BF occur
//   ctl01      the byte 0x01 occurs
//   line       a `#line N` / `# N` directive at the start of a line
//   badnum     the parse warns `badly delimited number`
//   htmlname   a node, subgraph or edge name, or an attribute name, is html (`<...>`)
//   parse-error the bundle's parser rejects it
// Bytes are read as bytes (parse(Uint8Array)), as the corpus workers do (ADR-0005).
import { readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { ORACLE_CORPUS_ROOT } from '../../../test/corpus/oracle-paths.mjs';

const MAX_BYTES = 4_000_000;
const manifest = JSON.parse(readFileSync(new URL('../../../test/corpus/corpus-manifest.json', import.meta.url)));
const mod = await import(pathToFileURL(process.argv[2]).href);
const MARK = /^[\u0001\uDFFF]/;
let warns = [];
mod.agseterrf((s) => { warns.push(s); return 0; });

function* graphs(g) { yield g; for (const s of g.subgraphs.values()) yield* graphs(s); }

function htmlNames(g) {
  for (const sg of graphs(g)) {
    if (MARK.test(sg.name)) return true;
    for (const n of sg.nodes.values()) if (MARK.test(n.name)) return true;
    for (const e of sg.edges) if (e.name && MARK.test(e.name)) return true;
  }
  const h = g.htmlAttrNames;
  return h !== undefined && Object.values(h).some((s) => s.size > 0);
}

const seen = new Map();
for (const row of manifest) {
  const file = join(ORACLE_CORPUS_ROOT, row.path);
  let r = seen.get(file);
  if (r === undefined) {
    r = new Set();
    let bytes;
    try { if (statSync(file).size > MAX_BYTES) { r.add('too-large'); } else bytes = new Uint8Array(readFileSync(file)); }
    catch { r.add('missing'); }
    if (bytes) {
      const latin = Buffer.from(bytes).toString('latin1');
      if (latin.includes('\xEF\xBB\xBF')) r.add('bom');
      if (latin.includes('\x01')) r.add('ctl01');
      if (/^#\s*(line\s*)?\d/m.test(latin)) r.add('line');
      warns = [];
      try { if (htmlNames(mod.parse(bytes))) r.add('htmlname'); } catch { r.add('parse-error'); }
      if (warns.some((w) => w.includes('badly delimited number'))) r.add('badnum');
    }
    seen.set(file, r);
  }
  if (r.size > 0) console.log(`${[...r].join(',')}\t${row.id}\t${row.engine}`);
}
