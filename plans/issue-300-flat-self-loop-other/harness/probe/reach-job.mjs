// SPDX-License-Identifier: EPL-2.0
//
// One render of one input on an instrumented bundle; the instrumentation
// prints P300REACH on stderr. A throw after the scan still counts, since the
// hits are already on stderr; it is reported as a P300THROW line and exit 3,
// so reach-scan.mjs can tell a render that threw from one that finished.
//
//   node reach-job.mjs <bundle.mjs> <input>
import { readFileSync } from 'node:fs';

/** The exit status of a render that threw (reach-scan.mjs's exit column). */
const THROW_EXIT = 3;
const [bundle, input] = process.argv.slice(2);
const { parse, render } = await import(bundle);
try {
  render(parse(readFileSync(input)), 'plain', { engine: 'dot' });
} catch (e) {
  const message = e instanceof Error ? e.message : String(e);
  process.stderr.write(`P300THROW ${message.split('\n')[0]}\n`);
  process.exitCode = THROW_EXIT;
}
