// SPDX-License-Identifier: EPL-2.0
// Issue #357, T2: render one file with a dump-patched port bundle (port-sfdp-dump.py)
// and let its GVTS lines reach stderr.
//   node dumpport.mjs <file> <engine> [bundle.mjs]
import { readFileSync } from 'node:fs';
const { parse, render } = await import(process.argv[4] ?? './port-instr.mjs');
const src = readFileSync(process.argv[2], 'utf8');
const ce = console.error, cw = console.warn; console.error = () => {}; console.warn = () => {};
render(parse(src), 'plain', { engine: process.argv[3] });
