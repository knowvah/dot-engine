// SPDX-License-Identifier: EPL-2.0
//
// Code review: this probe is outside tsconfig (src/ and test/ only), so it is
// never type-checked. Revisit if it is promoted into test/ or run in CI.
//
// Issue #300 planning probe: the port's svg, xdot, plain and json for inputs
// of the oracle's corpus root (`<id>.dot`), one file per (id, format) in
// <outDir>, for cmp.sh. It renders the checkout it sits in. A render that
// throws is recorded as a `THREW …` file, which cmp.sh reports as ERR, and
// makes the exit status 1.
//
//   npx tsx probe.mts <outDir> <id ...>
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { encodeBytes, parse, render } from '../../../../src/index.js';
import { ORACLE_CORPUS_ROOT } from '../../../../test/corpus/oracle-paths.mjs';

const FORMATS = ['svg', 'xdot', 'plain', 'json'] as const;
const THREW_EXIT = 1;
const STACK_LINES = 3;
const [outDir, ...ids] = process.argv.slice(2);
if (outDir === undefined || ids.length === 0) {
  process.stderr.write('usage: probe.mts <outDir> <id ...>\n');
  process.exit(2);
}

/** What a throw is recorded as: its message and the top of its cause's stack. */
function threwText(e: unknown): string {
  const message = e instanceof Error ? e.message : String(e);
  const cause = e instanceof Error && e.cause instanceof Error ? e.cause : undefined;
  const stack = cause?.stack?.split('\n').slice(0, STACK_LINES).join(' | ');
  return `THREW ${message} :: ${stack}\n`;
}

for (const id of ids) {
  const src = readFileSync(join(ORACLE_CORPUS_ROOT, `${id}.dot`));
  for (const f of FORMATS) {
    const file = join(outDir, `${id}.${f}`);
    try {
      writeFileSync(file, encodeBytes(render(parse(src), f, { engine: 'dot' })));
    } catch (e) {
      writeFileSync(file, threwText(e));
      process.exitCode = THREW_EXIT;
    }
  }
}
