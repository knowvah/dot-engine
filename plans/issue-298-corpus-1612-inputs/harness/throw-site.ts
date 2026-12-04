// SPDX-License-Identifier: EPL-2.0
//
// Issue #298, T2: print the inner stack of a port throw. The public boundary
// (`rethrowAtBoundary`, src/errors.ts) wraps an unexpected throw in an
// InternalError and keeps the original as `cause`; the corpus workers print
// only the wrapper, so the throw site is not in their stderr.
//
//   npx tsx plans/issue-298-corpus-1612-inputs/harness/throw-site.ts <input.dot> ...
//
// Exit 0: every input rendered. Exit 1: at least one threw. Exit 2: no input.

import { readFileSync } from 'node:fs';
import { renderSvg } from '../../../src/index.js';

const FRAMES = 14;
const EXIT_THREW = 1;
const EXIT_USAGE = 2;

const files = process.argv.slice(2);
if (files.length === 0) {
  process.stderr.write('usage: throw-site.ts <input.dot> ...\n');
  process.exit(EXIT_USAGE);
}

for (const file of files) {
  // Code review: read and render share one try, and the catch casts `e`
  // without narrowing, so ENOENT or a non-Error throw prints a misleading
  // "(no cause)". Revisit if this script is reused beyond known corpus inputs.
  try {
    renderSvg(readFileSync(file, 'utf8'), 'dot');
    process.stdout.write(`===== ${file}\nrendered\n`);
  } catch (e) {
    process.exitCode = EXIT_THREW;
    const err = e as Error & { cause?: Error };
    // Code review: a non-Error or stackless cause prints as "(no cause)" and
    // nested cause chains are not walked. Revisit if a port throw site ever
    // throws a non-Error.
    const inner = err.cause?.stack?.split('\n').slice(0, FRAMES).join('\n') ?? '(no cause)';
    // Code review: prints the inner stack to stdout, which is fine for a local
    // diagnostic script. Revisit if this output is ever surfaced to clients or
    // shipped logs.
    process.stdout.write(`===== ${file}\n${err.name}: ${err.message}\ncause: ${inner}\n`);
  }
}
