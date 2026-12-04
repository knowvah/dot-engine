// SPDX-License-Identifier: EPL-2.0
//
// Isolation worker for the dot parity survey (mission: dot-corpus-harness, T2).
//
// Renders ONE corpus input to SVG and writes it to stdout. This runs as a
// spawned subprocess so the survey runner stays responsive: the port has no CLI
// and some inputs trigger synchronous infinite loops that cannot be interrupted
// in-process (decisions.md AD-2). A hang here is killed by the parent's
// wall-clock timeout; a throw exits nonzero with the message on stderr.
//
//   tsx test/corpus/render-one.ts <inputPath> <engine>
//
// Node-only dev/test infra — never imported by src/index.ts.

import { readFileSync } from 'node:fs';
import { encodeBytes, parse, render, renderSvg } from '../../src/index.js';
import type { EngineName } from '../../src/gvc/context.js';
import { registerCorpusImageSizer } from './corpus-image-sizer.js';

/**
 * The file's text when it is valid UTF-8, else undefined. `renderSvg` takes a
 * string, so a valid file keeps the path it always had. A file that is not
 * valid UTF-8 goes to `parse` as bytes, as native dot reads it, and its svg is
 * written with `encodeBytes`, so each invalid byte comes back out as that byte
 * (ADR-0005).
 *
 * One difference from the old decode: a leading byte-order mark is kept as
 * U+FEFF (`ignoreBOM`), as `decodeBytes` keeps it, where the old decoder
 * dropped it. No corpus input starts with one; the grammar's BOM rule is #341.
 */
function validUtf8(buf: Buffer): string | undefined {
  try {
    return new TextDecoder('utf-8', { fatal: true, ignoreBOM: true }).decode(buf);
  } catch {
    return undefined;
  }
}

/** The svg bytes for one input file. */
function renderBytes(buf: Buffer, engine: EngineName): Uint8Array {
  const text = validUtf8(buf);
  if (text !== undefined) return encodeBytes(renderSvg(text, engine));
  return encodeBytes(render(parse(buf), 'svg', { engine }));
}

const inputPath = process.argv[2];
const engine = process.argv[3];

if (!inputPath || !engine) {
  process.stderr.write('usage: render-one <inputPath> <engine>\n');
  process.exit(2);
}

try {
  const src = readFileSync(inputPath);
  registerCorpusImageSizer(src); // #314: size images as native does
  process.stdout.write(renderBytes(src, engine));
} catch (err) {
  // Emit the thrown error on a sentinel line so the survey can distinguish it
  // from incidental warnings the port writes to stderr during rendering.
  const msg = err instanceof Error ? err.message : String(err);
  process.stderr.write(`__RENDER_ERROR__ ${msg.split('\n')[0]}\n`);
  if (err instanceof Error && err.stack) process.stderr.write(err.stack + '\n');
  process.exit(1);
}
