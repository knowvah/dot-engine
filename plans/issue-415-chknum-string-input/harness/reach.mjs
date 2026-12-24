// SPDX-License-Identifier: EPL-2.0
// Issue #415: corpus ids whose chkNum warning holds a non-ASCII character, the only
// output the mission changes. From the repository root:
//   node plans/issue-415-chknum-string-input/harness/reach.mjs <bundle.mjs>
// Candidates are the files where a digit or a '.' is directly followed by a byte >= 0x80
// (an over-approximation: strings and comments count). Each is parsed as bytes and as
// UTF-8 text; the last column counts the warnings the mission can change.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { ORACLE_CORPUS_ROOT } from '../../../test/corpus/oracle-paths.mjs';

const manifest = JSON.parse(readFileSync(new URL('../../../test/corpus/corpus-manifest.json', import.meta.url)));
const mod = await import(pathToFileURL(process.argv[2]).href);
const isNumberEnd = (b) => (b >= 0x30 && b <= 0x39) || b === 0x2e;

function warnings(src) {
  const pieces = [];
  mod.agseterrf((s) => { pieces.push(s); return 0; });
  try { mod.parse(src); } catch (e) { if (!(e instanceof mod.ParseError)) throw e; }
  return pieces.join('').split('\n').filter((l) => l.includes('badly delimited number'));
}

const seen = new Set();
let candidates = 0;
for (const { id, path } of manifest) {
  if (seen.has(path)) continue;
  seen.add(path);
  const bytes = readFileSync(join(ORACLE_CORPUS_ROOT, path));
  if (!bytes.some((b, i) => b >= 0x80 && i > 0 && isNumberEnd(bytes[i - 1]))) continue;
  candidates++;
  for (const [mode, src] of [['bytes', new Uint8Array(bytes)], ['string', bytes.toString('utf8')]]) {
    const w = warnings(src);
    console.log(`${id}\t${mode}\twarnings=${w.length}\tnon-ascii=${w.filter((l) => /[^\x00-\x7f]/.test(l)).length}`);
  }
}
console.log(`files=${seen.size} candidates=${candidates}`);
