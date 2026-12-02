// SPDX-License-Identifier: EPL-2.0
// One bytediff job in its own process: node bd-job.ts <bundle> <file> <engine> <format>
// (run by Node's built-in type stripping: no imports of local modules, erasable syntax only).
// Writes the output, then "\n--stderr--\n" and every captured console line, to stdout.
//
// The input goes to the bundle as the file's bytes and the output is written
// with the bundle's `encodeBytes` (ADR-0005). A bundle from before #207 has
// neither: its `parse` rejects a Uint8Array with ERR_INVALID_ARG_TYPE, and the
// job falls back to what it did then (strict UTF-8, else Latin-1, written as
// UTF-8), so a base and a head bundle can be compared.
import fs from 'node:fs';
import { pathToFileURL } from 'node:url';

interface Bundle {
  renderSvg(src: string, engine: string): string;
  render(graph: unknown, format: string, opts: { engine: string }): string;
  parse(src: string | Uint8Array): unknown;
  encodeBytes?: (text: string) => Uint8Array;
}

const [bundle = '', file = '', engine = '', format = ''] = process.argv.slice(2);
const buf = fs.readFileSync(file);
const DE = (await import(pathToFileURL(bundle).href)) as Bundle;
const sink: string[] = [];
for (const k of ['log', 'warn', 'error', 'info', 'debug'] as const) {
  console[k] = (...a: unknown[]): void => {
    sink.push(a.join(' '));
  };
}

/** The file's text when it is valid UTF-8, else undefined. */
function validUtf8(): string | undefined {
  try {
    return new TextDecoder('utf-8', { fatal: true, ignoreBOM: true }).decode(buf);
  } catch {
    return undefined;
  }
}

const isArgTypeError = (e: unknown): boolean =>
  e instanceof TypeError && (e as { code?: unknown }).code === 'ERR_INVALID_ARG_TYPE';

/** `parse` of the file's bytes, or undefined when the bundle takes strings only. */
function parseBytes(): unknown {
  try {
    return DE.parse(new Uint8Array(buf));
  } catch (e) {
    if (isArgTypeError(e)) return undefined;
    throw e;
  }
}

/** The job as every bundle ran it before #207: a decoded string in, a string out. */
function renderString(src: string): string {
  return format === 'svg' ? DE.renderSvg(src, engine) : DE.render(DE.parse(src), format, { engine });
}

/** svg keeps `renderSvg` for valid UTF-8 (its string path); other input and formats go in as bytes. */
function renderJob(): string {
  const text = validUtf8();
  if (format === 'svg' && text !== undefined) return DE.renderSvg(text, engine);
  const g = parseBytes();
  if (g === undefined) return renderString(text ?? buf.toString('latin1'));
  return DE.render(g, format, { engine });
}

let out: string;
try {
  out = renderJob();
} catch (e) {
  out = `THROW ${e instanceof Error ? e.message : String(e)}`;
}
const text = `${out}\n--stderr--\n${sink.join('\n')}`;
const encode = DE.encodeBytes;
process.stdout.write(encode === undefined ? text : encode(text), () => process.exit(0));
