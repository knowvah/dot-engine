// SPDX-License-Identifier: EPL-2.0

/**
 * The probes of issue #320 (cgraph write.c and attr.c) and native's output for
 * them. `native/` is the carried oracle's own text, written by the harness's
 * `recapture.sh` (ADR-0003, ADR-0006); a probe's engine is its name's prefix.
 */

import { existsSync, readFileSync } from 'node:fs';
import { agseterrf } from '../../src/common/agerr.js';
import type { EngineName } from '../../src/gvc/context.js';
import { parse } from '../../src/parser/index.js';
import { renderFormat } from './render-format.js';

// Code review: nothing records which oracle wrote native/. Revisit if the oracle moves past
// ADR-0006: run recapture.sh again.
const HARNESS = new URL('../../plans/issue-320-agwrite-attr-audit/harness/', import.meta.url);

/** A file of the harness directory. */
export const auditFile = (path: string): string => readFileSync(new URL(path, HARNESS), 'utf8');

/** The two formats whose whole text a probe compares with native's. */
export const TEXT_FORMATS = ['dot', 'xdot'] as const;

/** The DOT source of a probe. */
export const probeSource = (id: string): string => auditFile(`probes/${id}.gv`);

/** Native's text for a probe. One that native rejects (y19) has messages only. */
export const nativeProbe = (id: string, fmt: string): string =>
  auditFile(`native/${id}.${fmt}`);

/** Native's stderr for a probe under `-Tdot`; empty when it printed none. */
export function nativeProbeErr(id: string): string {
  const url = new URL(`native/${id}.err`, HARNESS);
  return existsSync(url) ? readFileSync(url, 'utf8') : '';
}

/** Run `body`, returning its result and every engine message it printed. */
export function captureErr<T>(body: () => T): { value: T; err: string } {
  let err = '';
  const old = agseterrf((s) => { err += s; });
  try {
    const value = body();
    return { value, err };
  } finally {
    agseterrf(old);
  }
}

/** The port's text and messages for a probe. */
export function portProbe(id: string, fmt: string): { out: string; err: string } {
  const engine = id.slice(0, id.indexOf('-')) as EngineName;
  const { value, err } = captureErr(() => renderFormat(parse(probeSource(id)), fmt, engine));
  return { out: value, err };
}
