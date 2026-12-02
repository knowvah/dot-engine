// SPDX-License-Identifier: EPL-2.0
// Port side of the #202 parse oracle: same input and output as xdot-native.c.
// Usage: npx tsx plans/issue-202-xdot-parsestring/harness/xdot-port.ts < cases.txt
import { readFileSync } from 'node:fs';
import { parseXDot, sprintXDot, XDOT_PARSE_ERROR } from '../../../src/xdot/index.js';

const lines = readFileSync(0, 'utf8').split('\n');
if (lines.at(-1) === '') lines.pop();
for (const line of lines) {
  const x = parseXDot(line);
  if (x === null) {
    console.log('NULL');
    continue;
  }
  const err = (x.flags & XDOT_PARSE_ERROR) !== 0 ? 1 : 0;
  console.log(`cnt=${x.ops.length} err=${err} ${sprintXDot(x)}`);
}
