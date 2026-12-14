// SPDX-License-Identifier: EPL-2.0
// Every ledger row must say what the port does with that C site, and the port file it
// names must hold that symbol and, for a fused or minmax row, call the helper.
// Usage: node <this file> [T3 ...]     exit 1 on an undecided or broken row, or an unknown id
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const DIR = join(HERE, 'ledger');
const SRC = join(HERE, '../../../src');
/** Dispositions that name a port symbol, then those that do not. */
const WITH_PORT = new Set(['already', 'fused', 'exact', 'vector', 'emulated', 'minmax']);
const WITHOUT_PORT = new Set(['no-port']);
/** What a port file must contain for a row changed by the mission. */
const HELPER = { fused: /\bfm[as]f?\(/, minmax: /\bf(?:min|max)\(/ };
const word = (symbol) => new RegExp(`(?<![\\w$])${symbol.replace(/[$.*+?^(){}|[\]\\]/g, '\\$&')}(?![\\w$])`);
const want = process.argv.slice(2);
const known = readdirSync(DIR).map((name) => name.replace('.tsv', ''));
const unknown = want.filter((id) => !known.includes(id));
if (unknown.length > 0) {
  console.error(`no ledger file for ${unknown.join(', ')}; known: ${known.join(', ')}`);
  process.exit(1);
}
let bad = 0;
for (const name of readdirSync(DIR).sort()) {
  const id = name.replace('.tsv', '');
  if (want.length > 0 && !want.includes(id)) continue;
  const counts = {};
  const rows = readFileSync(join(DIR, name), 'utf8').trimEnd().split('\n').slice(1);
  rows.forEach((row, i) => {
    const f = row.split('\t');
    const [disposition = '', port = '', note = ''] = f.slice(8);
    const fail = (why) => { bad++; console.log(`${name}:${i + 2} ${f[0]}:${f[2]} ${why}`); };
    counts[disposition || '(undecided)'] = (counts[disposition || '(undecided)'] ?? 0) + 1;
    if (WITHOUT_PORT.has(disposition)) { if (!note && id !== 'no-port') fail('no-port needs a note'); return; }
    if (!WITH_PORT.has(disposition)) { fail(`disposition "${disposition}"`); return; }
    const [file = '', symbol = ''] = port.split(':');
    const path = join(SRC, file);
    if (!symbol || !existsSync(path)) fail(`port "${port}" is not <file under src>:<symbol>`);
    else {
      const text = readFileSync(path, 'utf8');
      if (!word(symbol).test(text)) fail(`${symbol} not in src/${file}`);
      // a note `through <file>:<symbol>` says that the call is in a shared function
      if (HELPER[disposition] && !HELPER[disposition].test(text) && !note.startsWith('through ')) fail(`${disposition}, but src/${file} has no such call`);
    }
    if ((disposition === 'exact' || disposition === 'vector') && !note) fail(`${disposition} needs a note`);
  });
  console.log(`${id}: ${rows.length} rows ${JSON.stringify(counts)}`);
}
process.exit(bad > 0 ? 1 : 0);
