// SPDX-License-Identifier: EPL-2.0
//
// Issue #300 planning probe: a json document re-printed with sorted keys and
// a one-space indent, so `diff` compares two of them by value. An input that
// cannot be read or parsed is an error (exit 1, the file named on stderr),
// never a document: two failed renders must not compare equal.
//
//   node jnorm.mjs <file.json>
import { readFileSync } from 'node:fs';
import { sortKeys } from '../sort-keys.mjs';

const JNORM_FAULT_EXIT = 1;
const file = process.argv[2];
try {
  const value = JSON.parse(readFileSync(file, 'utf8'));
  console.log(JSON.stringify(sortKeys(value), null, 1));
} catch (e) {
  const why = e instanceof Error ? e.message : String(e);
  process.stderr.write(`jnorm: ${file}: ${why}\n`);
  process.exit(JNORM_FAULT_EXIT);
}
