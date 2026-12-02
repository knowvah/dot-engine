// SPDX-License-Identifier: EPL-2.0
// List corpus ids whose input is valid UTF-8 and holds a byte >= 0x80.
//   node plans/issue-207-byte-input/harness/valid-nonascii-ids.mjs   (from the repo root)
import fs from 'node:fs';
import { ORACLE_CORPUS_ROOT } from '../../../test/corpus/oracle-paths.mjs';
const m = JSON.parse(fs.readFileSync('test/corpus/corpus-manifest.json', 'utf8'));
const dec = new TextDecoder('utf-8', { fatal: true });
const out = [];
const unreadable = [];
const NAMED = 10; // unreadable files named on stderr; the rest are counted
let read = 0;
for (const e of m) {
  let buf;
  try { buf = fs.readFileSync(`${ORACLE_CORPUS_ROOT}/${e.path}`); } catch (err) { unreadable.push(`${e.id}: ${err.code ?? err.message}`); continue; }
  read++;
  if (!buf.some((b) => b >= 0x80)) continue;
  try { dec.decode(buf); } catch { continue; }
  out.push(`${e.id}\t${e.engine}\t${e.status}\t${buf.length}`);
}
console.log(out.join('\n'));
// A file that cannot be read is named on stderr; reading none is a failure.
if (unreadable.length > 0) console.error(`${unreadable.length} unreadable under ${ORACLE_CORPUS_ROOT}, first ${NAMED}:\n${unreadable.slice(0, NAMED).join('\n')}`);
if (read === 0) {
  console.error(`no corpus input could be read under ${ORACLE_CORPUS_ROOT}`);
  process.exit(1);
}
