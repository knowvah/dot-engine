// SPDX-License-Identifier: EPL-2.0
// List corpus ids whose input is not valid UTF-8 (the #207 reach).
//   node plans/issue-207-byte-input/harness/invalid-utf8-ids.mjs [corpus-root]   (from the repo root)
// corpus-root defaults to the oracle's test tree (test/corpus/oracle-paths.mjs).
// A file that cannot be read is counted and named; reading none is a failure.
import fs from 'node:fs';
import { ORACLE_CORPUS_ROOT } from '../../../test/corpus/oracle-paths.mjs';
const m = JSON.parse(fs.readFileSync('test/corpus/corpus-manifest.json','utf8'));
const root = process.argv[2] ?? ORACLE_CORPUS_ROOT;
const unreadable = [];
const NAMED = 10; // unreadable files named on stderr; the rest are counted
const entries = Array.isArray(m) ? m : (m.entries ?? m.cases ?? Object.values(m));
let bad = [], n = 0, latin = 0;
const dec = new TextDecoder('utf-8', { fatal: true });
for (const e of entries) {
  const p = e.path ?? e.file ?? e.input; if (!p) continue;
  let buf; try { buf = fs.readFileSync(root + '/' + p); } catch (err) { unreadable.push(`${e.id ?? p}: ${err.code ?? err.message}`); continue; }
  n++;
  try { dec.decode(buf); } catch { bad.push(e.id ?? p); if (/charset\s*=\s*"?(latin|l1|iso)/i.test(buf.toString('latin1'))) latin++; }
}
console.log('read', n, 'unreadable', unreadable.length, 'invalid', bad.length, 'with latin charset', latin);
console.log(bad.join(' '));
if (unreadable.length > 0) console.error(`${unreadable.length} unreadable under ${root}, first ${NAMED}:\n${unreadable.slice(0, NAMED).join('\n')}`);
if (n === 0) {
  console.error(`no corpus input could be read under ${root}`);
  process.exit(1);
}
