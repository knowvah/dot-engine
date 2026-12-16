// SPDX-License-Identifier: EPL-2.0
// Planning prototype for #386 (not run by any test). Paths are the planner's.
import { readFileSync } from 'node:fs';
const R = process.argv[2]; const names = process.argv.slice(3);
const docs = ['api.md','types.md'].map(f => readFileSync(`${R}/docs-site/guide/${f}`,'utf8')).join('\n');
const heads = docs.split('\n').filter(l => /^#{2,4} /.test(l)).join('\n');
const code = [...docs.matchAll(/`([^`\n]+)`/g)].map(x=>x[1]).join('\n') + [...docs.matchAll(/^```[^\n]*\n([\s\S]*?)^```/gm)].map(x=>x[1]).join('\n');
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const notHead = names.filter(n => !new RegExp('`'+esc(n)+'`').test(heads));
const notCode = names.filter(n => !new RegExp('\\b'+esc(n)+'\\b').test(code));
console.log('not in heading:', notHead.length, notHead.join(' ')); console.log('not in code span:', notCode.length, notCode.join(' '));
