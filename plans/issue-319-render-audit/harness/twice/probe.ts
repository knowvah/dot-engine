// SPDX-License-Identifier: EPL-2.0
// Port twin of twice-native's seq mode for issue #319 (copied from issue-191): one parsed graph, a script of
// l = ctx.layout, f = ctx.freeLayout, anything else = renderWithContext in that format,
// each render printed after a "== render N" line, as twice.c prints it.
// usage: npx tsx plans/issue-319-render-audit/harness/twice/probe.ts <file> <engine> <ops>
import { readFileSync } from 'node:fs';
import { parse, renderWithContext } from '../../../../src/index.js';
import { createDefaultContext } from '../../../../src/gvc/default-context.js';

const [file, engine, ops] = process.argv.slice(2);
if (file === undefined || engine === undefined || ops === undefined) {
  process.stderr.write('usage: probe.ts <file> <engine> <ops>\n');
  process.exit(2);
}
const g = parse(readFileSync(file, 'utf8'));
const ctx = createDefaultContext();
let n = 0;
for (const op of ops.split(',')) {
  if (op === 'l') ctx.layout(g, engine);
  else if (op === 'f') ctx.freeLayout(g, engine);
  else {
    n += 1;
    process.stdout.write(`== render ${n}\n${String(renderWithContext(ctx, g, op))}`);
  }
}
