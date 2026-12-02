// SPDX-License-Identifier: EPL-2.0
// Render one DOT file given as bytes and write the output with encodeBytes.
//   npx tsx plans/issue-207-byte-input/harness/probe.ts <file> <format> [engine=dot] [string]
// With a fourth argument "string" the input is decoded the way the corpus
// workers did before #207 (strict UTF-8, else Latin-1) and written as UTF-8.
import { readFileSync } from 'node:fs';
import { parse, render, encodeBytes } from '../../../src/index.js';
import type { OutputFormat } from '../../../src/render/public.js';
import type { EngineName } from '../../../src/gvc/context.js';

const [file, format, engine = 'dot', mode = 'bytes'] = process.argv.slice(2);
const buf = readFileSync(file!);
function oldDecode(b: Buffer): string {
  try {
    return new TextDecoder('utf-8', { fatal: true }).decode(b);
  } catch {
    return b.toString('latin1');
  }
}
const g = mode === 'string' ? parse(oldDecode(buf)) : parse(new Uint8Array(buf));
const out = render(g, format as OutputFormat, { engine: engine as EngineName });
process.stdout.write(mode === 'string' ? out : encodeBytes(out));
