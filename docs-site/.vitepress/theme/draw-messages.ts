// SPDX-License-Identifier: EPL-2.0
/**
 * Draws DOT text and keeps what the engine says about it, so that the page can
 * show it. Most readers never open the browser's console.
 */
import type { agseterrf, renderSvg } from '../../../src/index.js';

/** How the parser's own error starts when it only lists the characters it could take. */
const EXPECTED_LIST = 'Expected ';
const MESSAGE_START = /^(?:Error|Warning): /;
const ERROR_START = /^Error: /;

/** The two functions of the library that this needs; the caller passes them in. */
export interface DrawLibrary {
  renderSvg: typeof renderSvg;
  agseterrf: typeof agseterrf;
}

export interface DrawResult {
  /** The drawing, or null when the text cannot be drawn. */
  svg: string | null;
  /** Messages as Graphviz prints them, each once, in order. */
  messages: string[];
}

/** One entry a message; a line without `Error:` or `Warning:` continues the one before. */
export function splitMessages(printed: string): string[] {
  const messages: string[] = [];
  for (const line of printed.split('\n').map((l) => l.trimEnd()).filter(Boolean)) {
    if (messages.length === 0 || MESSAGE_START.test(line)) messages.push(line);
    else messages.push(`${messages.pop()}\n${line}`);
  }
  return [...new Set(messages)];
}

function toConsole(message: string): void {
  if (ERROR_START.test(message)) console.error(message);
  else console.warn(message);
}

/** The text of a thrown error, or none if Graphviz's own message says it better. */
function thrownText(e: unknown, printed: readonly string[]): string[] {
  const text = e instanceof Error ? e.message : String(e);
  return printed.length > 0 && text.startsWith(EXPECTED_LIST) ? [] : [text];
}

export function drawWithMessages(lib: DrawLibrary, source: string, engine: string): DrawResult {
  const pieces: string[] = [];
  const before = lib.agseterrf((piece) => { pieces.push(piece); });
  let svg: string | null = null;
  let thrown: { error: unknown } | null = null;
  try {
    svg = lib.renderSvg(source, engine);
  } catch (error) {
    thrown = { error };
  } finally {
    lib.agseterrf(before);
  }
  const printed = splitMessages(pieces.join(''));
  printed.forEach(toConsole);
  return { svg, messages: thrown ? [...printed, ...thrownText(thrown.error, printed)] : printed };
}
