// SPDX-License-Identifier: EPL-2.0
//
// Issue #300 planning probe: one `-Tplain` render of one input by the
// checkout this file sits in, which planning had instrumented (and then
// reverted) to print P300REACH on stderr; reach-job.mjs is the same render on
// a bundle. A throw after the scan still counts, since the hits are already
// on stderr; it is reported as a P300THROW line and exit 3, never swallowed.
//
//   npx tsx reach.mts <input.dot>
import { readFileSync } from 'node:fs';
import { parse, render } from '../../../../src/index.js';

const THROW_EXIT = 3;
try {
  render(parse(readFileSync(process.argv[2])), 'plain', { engine: 'dot' });
} catch (e) {
  const message = e instanceof Error ? e.message : String(e);
  process.stderr.write(`P300THROW ${message.split('\n')[0]}\n`);
  process.exitCode = THROW_EXIT;
}
