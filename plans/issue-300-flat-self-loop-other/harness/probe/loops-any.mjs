// SPDX-License-Identifier: EPL-2.0
//
// Parse-only cross-check for ids the reach scan could not finish: count the
// self-loops of the whole graph (labeled or not, so a label inherited from an
// `edge [label=…]` default is covered). No self-loop means the filter
// `aghead(e) != agtail(e)` cannot change the scan.
//
//   node loops-any.mjs <repo> <bundle.mjs> <id ...>
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const MESSAGE_CHARS = 80;
const [repo, bundle, ...ids] = process.argv.slice(2);
const { parse } = await import(bundle);
const { ORACLE_CORPUS_ROOT } = await import(join(repo, 'test/corpus/oracle-paths.mjs'));
const manifest = JSON.parse(readFileSync(join(repo, 'test/corpus/corpus-manifest.json'), 'utf8'));
for (const id of ids) {
  // Code review: unknown id surfaces as PARSEFAIL (TypeError on entry.path) and
  // `bundle` must be an absolute path or file URL. Revisit if this probe is
  // reused with arbitrary ids or relative bundle paths.
  const entry = manifest.find((e) => e.id === id);
  try {
    const g = parse(readFileSync(join(ORACLE_CORPUS_ROOT, entry.path)));
    const loops = g.edges.filter((e) => e.tail === e.head);
    const labeled = loops.filter((e) => (e.attrs.get('label') ?? '') !== '');
    console.log(id, 'edges', g.edges.length, 'loops', loops.length, 'labeledLoops', labeled.length);
  } catch (e) {
    console.log(id, 'PARSEFAIL', String(e.message).slice(0, MESSAGE_CHARS));
  }
}
