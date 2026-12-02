// SPDX-License-Identifier: EPL-2.0
// Reach probe for #301: render one DOT file to svg with the port and print one
// JSON line {file, reach, zero, concSlope, endSeg, merge, threw}:
//   reach      endSeg calls whose merge test differs between chainEdge.head and
//              portEdge.head (the calls #301 changed),
//   zero       concSlope calls with a zero in or out count (the 16.1.2 fallbacks),
//   concSlope  every concSlope call,
//   endSeg     every endSeg call, by caller (finish: finishChain, smode:
//              closeSmodeSeg, deadEnd: closeDeadEnd),
//   merge      the endSeg calls whose merge test is true, by caller.
// The totals show the counters were live: a row of zeros with endSeg calls is
// a true "nothing reaches", not a tree without the instrumentation.
//
// Needs reach-instrument.patch applied to the tree this file is run from (a
// scratch copy, never committed). Without it the probe exits 2 and prints no
// row. A render that throws still prints its row (threw: true), then the stack
// on stderr, and exits 1.
// Usage: npx tsx <this> <file.dot> <out.svg>
import fs from 'node:fs';
import { renderSvg } from '../../../../src/index.ts';

const HARNESS_FAULT_EXIT = 2;
const RENDER_THREW_EXIT = 1;
/** One marker per instrumented module (reach-instrument.patch). */
const INSTRUMENTED_MODULES = 2;

type Caller = 'finish' | 'smode' | 'deadEnd';
interface Counters {
  reach: number;
  concSlope: number;
  zero: unknown[];
  endSeg: Record<Caller, number>;
  merge: Record<Caller, number>;
}
const g = globalThis as unknown as { __r301: Counters; __r301Instrumented?: number };

function harnessFault(message: string): never {
  process.stderr.write(`reach.mts: ${message}\n`);
  process.exit(HARNESS_FAULT_EXIT);
}

const [file, out] = process.argv.slice(2);
if (file === undefined || out === undefined) harnessFault('usage: reach.mts <file.dot> <out.svg>');
if (g.__r301Instrumented !== INSTRUMENTED_MODULES) {
  harnessFault(
    `no-instrumentation: ${g.__r301Instrumented ?? 0} of ${INSTRUMENTED_MODULES} modules carry ` +
      'reach-instrument.patch; apply it to this tree first',
  );
}
const perCaller = (): Record<Caller, number> => ({ finish: 0, smode: 0, deadEnd: 0 });
g.__r301 = { reach: 0, concSlope: 0, zero: [], endSeg: perCaller(), merge: perCaller() };

let svg: string;
let stack: string | undefined;
try {
  svg = renderSvg(fs.readFileSync(file, 'latin1'), 'dot');
} catch (e) {
  const message = e instanceof Error ? e.message : String(e);
  stack = e instanceof Error ? (e.stack ?? message) : message;
  svg = `THROW ${message}`;
}
fs.writeFileSync(out, svg);
console.log(JSON.stringify({ file, ...g.__r301, threw: stack !== undefined }));
if (stack !== undefined) {
  process.stderr.write(`reach.mts: ${file}: ${stack}\n`);
  process.exitCode = RENDER_THREW_EXIT;
}
