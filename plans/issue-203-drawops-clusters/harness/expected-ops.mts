// SPDX-License-Identifier: EPL-2.0
// Expected getDrawOps stream from a native xdot file, read as the text says:
// every `graph [...]` statement's own draw attributes in text order (root
// first, then each subgraph statement depth-first; no inheritance), then the
// nodes, then the edges. Usage: npx tsx expected-ops.mts <native.xdot>
import { readFileSync } from 'node:fs';
import { parse } from '../../../src/parser/index.ts';
import { parseXDot } from '../../../src/xdot/index.ts';

// The same six keys, in the same order, as XDOT_DRAW_ATTRS in
// src/render/xdot-public.ts. Written out here on purpose: the expected stream
// must not be built from the code under test. Keep the two in step.
const KEYS = ['_draw_', '_ldraw_', '_hdraw_', '_tdraw_', '_hldraw_', '_tldraw_'];
const text = readFileSync(process.argv[2], 'utf8').replace(/\\\n/g, '');

/** The body of every `graph [ ... ]` statement, in text order. */
function graphStatements(src: string): string[] {
  const out: string[] = [];
  const re = /(^|\n)\s*graph \[/g;
  for (let m = re.exec(src); m !== null; m = re.exec(src)) {
    let i = re.lastIndex;
    let inStr = false;
    const start = i;
    for (; i < src.length; i++) {
      const c = src[i];
      if (inStr) { if (c === '\\') i++; else if (c === '"') inStr = false; }
      else if (c === '"') inStr = true;
      else if (c === ']') break;
    }
    out.push(src.slice(start, i));
  }
  return out;
}

function drawAttrs(body: string): Map<string, string> {
  const m = new Map<string, string>();
  const re = /(\w+)="((?:[^"\\]|\\.)*)"/g;
  for (let x = re.exec(body); x !== null; x = re.exec(body)) {
    m.set(x[1], x[2].replace(/\\"/g, '"'));
  }
  return m;
}

const ops: unknown[] = [];
const add = (attrs: Map<string, string>): void => {
  for (const k of KEYS) {
    const v = attrs.get(k);
    if (v === undefined) continue;
    // getDrawOps leaves out a stream that does not parse. A native stream
    // that does not parse must fail the job here, or both sides would drop
    // it and compare SAME.
    const p = parseXDot(v);
    if (p === null) throw new Error(`native ${k} did not parse: ${v}`);
    ops.push(...p.ops);
  }
};
for (const body of graphStatements(text)) add(drawAttrs(body));
const g = parse(text);
for (const n of g.nodes.values()) add(n.attrs);
for (const e of g.edges) add(e.attrs);
for (const op of ops) console.log(JSON.stringify(op));
