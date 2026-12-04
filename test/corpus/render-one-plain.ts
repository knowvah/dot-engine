// SPDX-License-Identifier: EPL-2.0
//
// Isolation worker for the plain/plain-ext conformance walk (mission:
// format-parity-matrix).
//
// Renders ONE corpus input to plain or plain-ext via the port and writes it
// to stdout. Mirrors test/corpus/render-one-json.ts exactly, differing only
// in the target format arg: `render(g, 'plain' | 'plain-ext')` instead of a
// hardcoded `render(g, 'json')`. Runs as a spawned subprocess so the walker
// stays responsive — some inputs trigger synchronous infinite loops that
// cannot be interrupted in-process; a hang here is killed by the parent's
// wall-clock timeout, a throw exits nonzero with the message on stderr
// behind a `__RENDER_ERROR__` sentinel.
//
//   tsx test/corpus/render-one-plain.ts <inputPath> <engine> <plain|plain-ext>
//
// Node-only dev/test infra — never imported by src/index.ts.

import { readFileSync } from 'node:fs';
import { encodeBytes, parse, render } from '../../src/index.js';
import type { OutputFormat, RenderOptions } from '../../src/render/public.js';
import type { EngineName } from '../../src/gvc/context.js';
import { registerCorpusImageSizer } from './corpus-image-sizer.js';

// The input goes to `parse` as the file's bytes, as native dot reads it, and
// the output is written with `encodeBytes`, so a byte that is not valid UTF-8
// comes back out as that byte (ADR-0005). For valid UTF-8 this is what
// decoding the file and writing the string as UTF-8 gave before.

const inputPath = process.argv[2];
const engine = (process.argv[3] ?? 'dot') as EngineName;
const format = (process.argv[4] ?? 'plain') as OutputFormat;

if (!inputPath) {
  process.stderr.write(
    'usage: render-one-plain <inputPath> [engine=dot] [format=plain|plain-ext]\n',
  );
  process.exit(2);
}

if (format !== 'plain' && format !== 'plain-ext') {
  process.stderr.write(`unsupported format: ${format} (expected plain|plain-ext)\n`);
  process.exit(2);
}

try {
  const src = readFileSync(inputPath);
  registerCorpusImageSizer(src); // #314: size images as native does
  const g = parse(src);
  const opts: RenderOptions = { engine };
  const plain = render(g, format, opts);
  process.stdout.write(encodeBytes(plain));
} catch (err) {
  // Emit the thrown error on a sentinel line so the walker can distinguish it
  // from incidental warnings the port writes to stderr during rendering.
  const msg = err instanceof Error ? err.message : String(err);
  process.stderr.write(`__RENDER_ERROR__ ${msg.split('\n')[0]}\n`);
  if (err instanceof Error && err.stack) process.stderr.write(err.stack + '\n');
  process.exit(1);
}
