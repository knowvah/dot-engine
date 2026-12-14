// SPDX-License-Identifier: EPL-2.0
// Compares the output of fma-sites.py with the ledger, for use after an oracle upgrade.
// Usage: node <this file> <sites.tsv>     exit 1 when a site was added or is gone
// Line numbers move with every release, so a site is matched by file, function, kind,
// type and the text of its line; a matched site on another line is counted as moved.
import { readFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const LEDGER = join(dirname(fileURLToPath(import.meta.url)), 'ledger');
const [file] = process.argv.slice(2);
if (file === undefined) {
  console.error('usage: node compare-sites.mjs <sites.tsv>');
  process.exit(2);
}

const rowsOf = (path) => readFileSync(path, 'utf8').trimEnd().split('\n').slice(1).map((row) => {
  const [cFile, fn, line, col, kind, type, text = ''] = row.split('\t');
  return { line, label: `${cFile}:${line}:${col} ${fn} ${kind}`, key: [cFile, fn, kind, type, text.replace(/\s+/g, ' ').trim()].join('\t') };
});

/** key -> the rows that have it: one line may hold several sites. */
function byKey(rows) {
  const map = new Map();
  for (const r of rows) map.set(r.key, [...(map.get(r.key) ?? []), r]);
  return map;
}

const ledger = byKey(readdirSync(LEDGER).flatMap((name) => rowsOf(join(LEDGER, name))));
const sites = byKey(rowsOf(file));
const only = (a, b) => [...a].flatMap(([key, rows]) => rows.slice(b.get(key)?.length ?? 0)
  .map((r) => `${r.label}  ${key.split('\t')[4]}`));
const added = only(sites, ledger);
const gone = only(ledger, sites);
const moved = [...sites].reduce((n, [key, rows]) =>
  n + rows.filter((r, i) => ledger.get(key)?.[i] !== undefined && ledger.get(key)[i].line !== r.line).length, 0);
added.forEach((s) => console.log(`added  ${s}`));
gone.forEach((s) => console.log(`gone   ${s}`));
console.log(`${added.length} added, ${gone.length} gone, ${moved} moved to another line`);
process.exit(added.length + gone.length > 0 ? 1 : 0);
