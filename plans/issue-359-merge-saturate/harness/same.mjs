// SPDX-License-Identifier: EPL-2.0
// Base bundle vs head bundle on `dot` svg, one process per input, no native run:
//   [CAP_MS=<ms>] node plans/issue-359-merge-saturate/harness/same.mjs <base> <head> <list>
// Run from the repo root. A list line is a path under the corpus root. A bundle is built as
// compare.mjs's header says, and runs in `test/tools/bd-job.ts` (Node 22.18 or later).
// Prints every input whose result differs or is missing (capped or died), then the counts.
// A throw is compared by its text. Exit status: 0 all the same, 1 a difference, 2 bad
// arguments or an empty list, 3 an input gave no result.
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { ORACLE_CORPUS_ROOT } from '../../../test/corpus/oracle-paths.mjs';

const EXIT = { differs: 1, usage: 2, noResult: 3 };
const CAP_MS = Number(process.env.CAP_MS ?? 120_000);
const BD_JOB = fileURLToPath(new URL('../../../test/tools/bd-job.ts', import.meta.url));
const [base, head, list] = process.argv.slice(2);
if (!base || !head || !list || !(CAP_MS > 0 && Number.isFinite(CAP_MS))) {
  console.error('usage: [CAP_MS=<ms>] node same.mjs <base> <head> <list>');
  process.exit(EXIT.usage);
}

/** The job's output and captured warnings, or null when the process died or was capped. */
function job(bundle, file) {
  const r = spawnSync('node', [BD_JOB, path.resolve(bundle), file, 'dot', 'svg'], {
    encoding: 'latin1', maxBuffer: 1 << 28, timeout: CAP_MS,
  });
  return r.error || r.status !== 0 ? null : r.stdout;
}

const inputs = fs.readFileSync(list, 'utf8').split('\n').filter(Boolean);
if (inputs.length === 0) {
  console.error(`no inputs in ${list}`);
  process.exit(EXIT.usage);
}

const count = { same: 0, differs: 0, noResult: 0 };
for (const rel of inputs) {
  const file = path.join(ORACLE_CORPUS_ROOT, rel);
  const b = job(base, file);
  const h = job(head, file);
  const verdict = b === null || h === null ? 'noResult' : b === h ? 'same' : 'differs';
  count[verdict] += 1;
  if (verdict !== 'same') console.log(`${verdict} ${rel}`);
}
console.log(JSON.stringify(count));
process.exitCode = count.differs > 0 ? EXIT.differs : count.noResult > 0 ? EXIT.noResult : 0;
