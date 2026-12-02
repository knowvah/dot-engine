// SPDX-License-Identifier: EPL-2.0
//
// Issue #300 planning probe, parse only: the applicable dot ids of the corpus
// manifest whose graph has a self-loop with a non-empty edge-level `label`.
// A labeled self-loop is necessary for the filter to change the scan; a label
// that comes only from an `edge [label=…]` default is not seen here
// (loops-any.mjs counts every loop). It parses with the checkout it sits in.
// Prints `<id> <labeled loops>`, or `<id> PARSEFAIL <message>`.
//
//   npx tsx loops.mts
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parse } from '../../../../src/index.js';
import { ORACLE_CORPUS_ROOT } from '../../../../test/corpus/oracle-paths.mjs';

const MESSAGE_CHARS = 60;
const MANIFEST = fileURLToPath(
  new URL('../../../../test/corpus/corpus-manifest.json', import.meta.url),
);
const manifest: Array<{ id: string; path: string; status: string; engine: string }> = JSON.parse(
  readFileSync(MANIFEST, 'utf8'),
);

for (const entry of manifest) {
  if (entry.status !== 'applicable' || entry.engine !== 'dot') continue;
  try {
    const g = parse(readFileSync(join(ORACLE_CORPUS_ROOT, entry.path)));
    const labeled = g.edges.filter((e) => e.tail === e.head && (e.attrs.get('label') ?? '') !== '');
    if (labeled.length > 0) console.log(entry.id, labeled.length);
  } catch (e) {
    const message = e instanceof Error ? e.message : String(e);
    console.log(entry.id, 'PARSEFAIL', message.slice(0, MESSAGE_CHARS));
  }
}
