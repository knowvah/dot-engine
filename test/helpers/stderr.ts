// SPDX-License-Identifier: EPL-2.0
/**
 * Stderr of one port render, as native graphviz prints it (issue #318): the
 * pieces cgraph's `out` hands to `agseterrf`, joined. A render that throws
 * returns what was printed before the throw and the error.
 */
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { agseterrf } from '../../src/common/agerr.js';
import type { EngineName } from '../../src/gvc/context.js';
import { parse } from '../../src/parser/index.js';
import { render, type OutputFormat } from '../../src/render/index.js';

export interface StderrRun {
  stderr: string;
  stdout: string;
  error: unknown;
}

/** What the agerr family printed while a `captureAgerr` callback ran. */
export interface AgerrCapture<T> {
  result: T;
  /** The pieces `agseterrf` received, in order. */
  pieces: string[];
  /** The pieces joined: the stderr text. */
  stderr: string;
}

/**
 * Run `run` with an `agseterrf` hook installed and return its result and what
 * the agerr family printed. The previous hook is restored even when `run`
 * throws; the throw propagates.
 */
export function captureAgerr<T>(run: () => T): AgerrCapture<T> {
  const pieces: string[] = [];
  const prev = agseterrf((s) => {
    pieces.push(s);
  });
  try {
    const result = run();
    return { result, pieces, stderr: pieces.join('') };
  } finally {
    agseterrf(prev);
  }
}

/** Render `src` with `engine` to `format` (default `dot`), capturing stderr. */
export function renderStderr(
  src: string, engine: EngineName = 'dot', format: OutputFormat = 'dot',
): StderrRun {
  let stdout = '';
  let error: unknown = null;
  const { stderr } = captureAgerr(() => {
    try {
      stdout = render(parse(src), format, { engine });
    } catch (e) {
      error = e;
    }
  });
  return { stderr, stdout, error };
}

/** Native's warning for a set on both the first and the last rank, led by `leader`. */
export function minmaxWarning(leader: string): string {
  return `Warning: ${leader} is constrained to both the first and last rank, using the first\n`;
}

/** The #318 mission harness: probes and their native stderr. */
const HARNESS_318 = new URL('../../plans/issue-318-diagnostics-audit/harness/', import.meta.url);

/** Read one harness file, failing with the probe name when it is missing. */
function readHarness(rel: string, name: string): string {
  const url = new URL(rel, HARNESS_318);
  if (!existsSync(url)) {
    throw new Error(`#318 harness probe ${name}: ${fileURLToPath(url)} is missing (plans/ must be kept)`);
  }
  return readFileSync(url, 'utf8');
}

/** Probe `name` of the #318 harness and its native stderr (carried 16.1.2). */
export function probe318(name: string): { src: string; native: string } {
  return {
    src: readHarness(`probes/${name}.gv`, name),
    native: readHarness(`native/${name}.err`, name),
  };
}
