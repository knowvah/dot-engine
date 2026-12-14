// SPDX-License-Identifier: EPL-2.0

/**
 * Compare the port with the native output a mission harness recorded: a probe
 * is `probes/<engine>-<name>.gv`, its references are `native/<engine>-<name>.dot`,
 * `.plain` and, when native wrote to stderr, `.err`. `native/ORACLE` starts with the
 * version of the oracle that wrote them.
 */

import { existsSync, readFileSync } from 'node:fs';
import { agseterrf } from '../../src/common/agerr.js';
import { parse } from '../../src/parser/index.js';
import { ORACLE_VERSION } from '../corpus/oracle-paths.mjs';
import { renderFormat } from './render-format.js';

export interface ProbeOutput {
  readonly dot: string;
  readonly plain: string;
  /** Every message of the dot render, as stderr shows them. */
  readonly err: string;
}

export interface ProbeHarness {
  source(probe: string): string;
  native(probe: string): ProbeOutput;
  port(probe: string): ProbeOutput;
}

/** Run `fn` and return its value with the messages the engine raised. */
export function withMessages<T>(fn: () => T): { value: T; err: string } {
  const messages: string[] = [];
  const old = agseterrf((s) => { messages.push(s); return 0; });
  try {
    return { value: fn(), err: messages.join('') };
  } finally {
    agseterrf(old);
  }
}

/**
 * The harness in `dir` (a directory URL ending in `/`).
 * @throws when its references are another oracle's: run its `recapture.sh`
 */
export function probeHarness(dir: URL): ProbeHarness {
  const read = (name: string): string => readFileSync(new URL(name, dir), 'utf8');
  const [version] = read('native/ORACLE').split('\n');
  if (version !== ORACLE_VERSION) {
    throw new Error(`${dir.pathname}native is graphviz ${version}'s output, the oracle is ${ORACLE_VERSION}: run recapture.sh`);
  }
  const source = (probe: string): string => read(`probes/${probe}.gv`);
  return {
    source,
    native: (probe) => ({
      dot: read(`native/${probe}.dot`),
      plain: read(`native/${probe}.plain`),
      err: existsSync(new URL(`native/${probe}.err`, dir)) ? read(`native/${probe}.err`) : '',
    }),
    port: (probe) => {
      const engine = probe.split('-')[0]!;
      const draw = (format: string): string => renderFormat(parse(source(probe)), format, engine);
      const dot = withMessages(() => draw('dot'));
      return { dot: dot.value, plain: withMessages(() => draw('plain')).value, err: dot.err };
    },
  };
}
