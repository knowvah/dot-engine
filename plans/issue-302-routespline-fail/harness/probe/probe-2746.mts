// SPDX-License-Identifier: EPL-2.0
// Code review: harness script imports Node built-ins (fs, child_process).
// Revisit if it is moved under src/ or included in a browser bundle.
// Planning probe for #302: render one DOT file with the port's tryRenderSvg and
// print the result head and the captured stderr lines.
// Usage: npx tsx plans/issue-302-routespline-fail/harness/probe/probe-2746.mts <file.dot>
import fs from 'node:fs';
import { tryRenderSvg } from '../../../../src/index.ts';
const src = fs.readFileSync(process.argv[2], 'utf8');
const errs: string[] = [];
const orig = console.error; console.error = (...a: unknown[]) => errs.push(a.join(' '));
const ow = console.warn; console.warn = (...a: unknown[]) => errs.push(a.join(' '));
const r = tryRenderSvg(src, 'dot'); console.error = orig; console.warn = ow;
console.log('RESULT keys', Object.keys(r), 'svg?', JSON.stringify(r).includes('<svg'), JSON.stringify(r).slice(0,300));
console.log('STDERR:', errs);
