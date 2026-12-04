// SPDX-License-Identifier: EPL-2.0
// Planning probe for #299: the port renders after a layout error and reports it.
// Run from the repo root: npx tsx plans/issue-299-render-skip-docs/harness/port.mts
import { renderSvg, agseterrf } from '../../../src/index.ts';
const src = 'digraph { ordering=bogus; a -> b }\n';
const errs: string[] = [];
const orig = console.error;
console.error = (...a: unknown[]) => { errs.push(a.join(' ')); };
let svg: string;
try {
  svg = renderSvg(src, 'dot');
} finally {
  console.error = orig;
}
console.log('bytes', Buffer.byteLength(svg), 'nodes', (svg.match(/class="node"/g) || []).length, 'console.error', JSON.stringify(errs));
const pieces: string[] = [];
const prev = agseterrf((m: string) => { pieces.push(m); return 0; });
try {
  renderSvg(src, 'dot');
} finally {
  agseterrf(prev);
}
console.log('agseterrf pieces', JSON.stringify(pieces));
