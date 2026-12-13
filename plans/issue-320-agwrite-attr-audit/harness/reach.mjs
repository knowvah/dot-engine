// SPDX-License-Identifier: EPL-2.0
// Issue #320, gate 6: which inputs can reach a changed branch of the dot/xdot
// writer. Parse only, no layout.
// `unparsed` is an input the port's parser rejects and `too-large` one it was
// not given; neither was scanned.
//   node reach.mjs <bundle.mjs> <dir...>  ->  TSV: reasons  path below <dir>
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { pathToFileURL } from 'node:url';

const [bundle, ...dirs] = process.argv.slice(2);
const mod = await import(pathToFileURL(bundle).href);
mod.agseterrf(() => 0);
const ID = /^([A-Za-z_\u0080-￿][A-Za-z0-9_\u0080-￿]*|-?(\.[0-9]+|[0-9]+(\.[0-9]*)?))$/;
const KEYWORD = /^(node|edge|strict|graph|digraph|subgraph)$/i;
const NODE_COMPUTED = ['pos', 'width', 'height', 'xlp', 'rects', '_draw_', '_ldraw_'];
const EDGE_COMPUTED = ['pos', 'lp', 'xlp', 'head_lp', 'tail_lp', 'tailport', 'headport',
  '_draw_', '_ldraw_', '_hdraw_', '_tdraw_', '_hldraw_', '_tldraw_'];
const MAX_BYTES = 8_000_000;

function* files(p) {
  if (statSync(p).isFile()) { if (/\.(gv|dot)$/.test(p)) yield p; return; }
  for (const f of readdirSync(p).sort()) yield* files(join(p, f));
}
const HTML_MARK = '\u0001';
const isHtml = (v) => v?.startsWith(HTML_MARK) === true;
const oddName = (k) => !ID.test(k) || KEYWORD.test(k);

function scanGraph(g, hit) {
  const attrs = [...g.attrs];
  if (g.htmlAttrNames !== undefined) hit.add('htmlname');
  if (g.parent === null && isHtml(g.attrs.get('linelength'))) hit.add('htmllinelen');
  if (attrs.some(([k]) => oddName(k))) hit.add('name');
  for (const defs of [g.nodeDefaults, g.edgeDefaults]) {
    for (const [k, v] of defs) {
      if (oddName(k)) hit.add('name');
      if (v === '') hit.add('emptydef');
    }
  }
  if (NODE_COMPUTED.some((k) => g.nodeDefaults.has(k) && k !== 'width' && k !== 'height')) hit.add('nodedef');
  if (EDGE_COMPUTED.some((k) => g.edgeDefaults.has(k))) hit.add('edgedef');
  if (g.parent !== null) {
    const ownLayout = g.attrs.has('layout') && !g.seededAttrs?.has('layout');
    if (ownLayout || g.nodeDefaults.has('layout') || g.edgeDefaults.has('layout')) hit.add('sublayout');
    if ((g.pinnedAttrs?.size ?? 0) > 0) hit.add('pin');
    if (g.name.startsWith('%')) hit.add('anon');
    if (attrs.some(([k, v]) => v === '' && !g.seededAttrs?.has(k))) hit.add('emptyattr');
  }
  if (g.attrs.has('_draw_') || g.attrs.has('_ldraw_')) hit.add('draw');
  for (const s of g.subgraphs.values()) scanGraph(s, hit);
}

for (const d of dirs) {
  for (const f of files(d)) {
    const path = relative(d, f);
    if (statSync(f).size > MAX_BYTES) { console.log(`too-large\t${path}`); continue; }
    let g;
    try { g = mod.parse(readFileSync(f)); } catch { console.log(`unparsed\t${path}`); continue; }
    const hit = new Set();
    scanGraph(g, hit);
    for (const n of g.nodes.values()) if ([...n.attrs.keys()].some(oddName)) hit.add('name');
    for (const e of g.edges) {
      if ([...e.attrs.keys()].some(oddName)) hit.add('name');
      if (e.attrs.has('key')) hit.add('key');
      if (['tailport', 'headport'].some((k) => e.attrs.get(k) === HTML_MARK)) hit.add('emptyport');
    }
    if (hit.size > 0) console.log(`${[...hit].sort().join(',')}\t${path}`);
  }
}
