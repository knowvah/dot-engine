// SPDX-License-Identifier: EPL-2.0
// Port side of the parse oracle: same input and output as xdot-strings.c.
// Usage: npx tsx port-strings.mts [src-dir] < lines   (default: this repo's src)
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import type { XdotColor, XdotOp } from '../../../src/xdot/types.ts';

const src = resolve(process.argv[2] ?? new URL('../../../src', import.meta.url).pathname);
const url = (p: string): string => pathToFileURL(`${src}/${p}`).href;
// The directory is a run-time choice; its modules are taken to have this repo's types.
const { parseXDot, XDOT_PARSE_ERROR } =
  (await import(url('xdot/index.ts'))) as typeof import('../../../src/xdot/index.ts');
const { encodeBytes } =
  (await import(url('common/byte-string.ts'))) as typeof import('../../../src/common/byte-string.ts');

const hex = (s: string): string => Buffer.from(encodeBytes(s)).toString('hex');

function colorStrings(c: XdotColor): string[] {
  if (c.type === 'none') return [c.clr];
  return (c.type === 'linear' ? c.ling : c.ring).stops.map((t) => t.color);
}

/** The strings an op holds, or null for an op without any. */
function strings(op: XdotOp): string[] | null {
  switch (op.kind) {
    case 'text': return [op.text.text];
    case 'fill_color': case 'pen_color': return [op.color];
    case 'grad_fill_color': case 'grad_pen_color': return colorStrings(op.gradColor);
    case 'font': return [op.font.name];
    case 'style': return [op.style];
    case 'image': return [op.image.name];
    default: return null;
  }
}

function opStrings(op: XdotOp): string {
  const s = strings(op);
  return s === null ? ' other' : ` ${op.kind}:${s.map(hex).join(',')}`;
}

const lines = readFileSync(0, 'utf8').split('\n');
if (lines.at(-1) === '') lines.pop();
for (const line of lines) {
  const x = parseXDot(line);
  console.log(x === null ? 'NULL'
    : `cnt=${x.ops.length} err=${x.flags & XDOT_PARSE_ERROR ? 1 : 0}${x.ops.map(opStrings).join('')}`);
}
