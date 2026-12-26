// SPDX-License-Identifier: EPL-2.0
// Issue #450: compare a port bundle with the carried oracle (xdot) on the ids
// whose native output graphviz!5265 changes, plus two that still fail.
// Usage, from the repository root:
//   npx tsx plans/issue-450-pathplan-rounding/harness/survey.ts <bundle.mjs>
// Columns: engine, id, diffs at 0.01 pt, diffs at 0.5 pt (the sfdp track's
// tolerance; structural ones in brackets), byte equality, diagnostic lines on
// each side, first diff. A side that cannot start, times out, is killed or
// draws nothing (native: with no diagnostic) gives a HARNESS ERROR row, and the
// script exits 1.
import { execFile } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { compareXdot } from '../../../test/golden/compare-xdot.js';
import {
  ORACLE_CORPUS_ROOT, ORACLE_DOT_BIN, ORACLE_GVBINDIR, ORACLE_GVBINDIR_ALL,
} from '../../../test/corpus/oracle-paths.mjs';

const LANES = 4;
const CAP_MS = 60_000;
const STDERR_MARK = '\n--stderr--\n';
const STRUCTS = [
  'graphs-structs', 'tree-doc-dotguide-structs', 'tree-doc-infosrc-record', 'tree-graphs-directed-structs',
];
const IDS: Record<string, string[]> = {
  dot: [...STRUCTS, '1332', '2470'],
  circo: ['2168_1', '241_0', '241_1', '42'],
  twopi: ['241_0', '241_1'],
  neato: ['2168_1', '241_0', 'tree-graphs-undirected-ngk10_4'],
  fdp: ['2168_1', '241_0', '241_1'],
  sfdp: ['2168_1', '2168_2', '2168_3', '2168_4', '241_0', '241_1', '42'],
};

interface Entry { id: string; path: string }
const bundle = resolve(process.argv[2] ?? 'dist/index.js');
const manifest = JSON.parse(readFileSync('test/corpus/corpus-manifest.json', 'utf8')) as Entry[];

interface Result { out: string; err: string; failure: string | null }

/** Run a command. An exit status is not a failure: native exits 1 after a layout error. */
function run(cmd: string, args: string[], env: Record<string, string>): Promise<Result> {
  const options = {
    env: { ...process.env, ...env }, timeout: CAP_MS, maxBuffer: 1 << 28, encoding: 'latin1',
  } as const;
  return new Promise((done) => {
    execFile(cmd, args, options, (error, out, err) => {
      const exited = error === null || typeof error.code === 'number';
      done({ out, err, failure: exited ? null : `${cmd}: ${error.code ?? error.signal ?? error.message}` });
    });
  });
}

const DIAGNOSTIC = /not in any triangle|routesplines|control points|lost .* edge/;
const diagnostics = (s: string): number => s.split('\n').filter((l) => DIAGNOSTIC.test(l)).length;

/** The compared columns of a row that both sides drew. */
function compared(port: string, native: string, diag: string): string {
  const strict = compareXdot(port, native).diffs;
  const track = compareXdot(port, native, 0.5).diffs;
  const structural = track.filter((d) => d.kind === 'structural').length;
  const first = strict[0] === undefined ? '' : `${strict[0].path}: ${strict[0].actual} vs ${strict[0].expected}`;
  return [
    `@0.01=${strict.length}`, `@0.5=${track.length} (${structural})`, `bytes=${port === native}`, diag, first,
  ].join('\t');
}

async function columns(engine: string, id: string): Promise<string> {
  const entry = manifest.find((m) => m.id === id);
  if (entry === undefined) return 'HARNESS ERROR\tnot in the manifest';
  const file = join(ORACLE_CORPUS_ROOT, entry.path);
  const gvbindir = engine === 'dot' ? ORACLE_GVBINDIR : ORACLE_GVBINDIR_ALL;
  const native = await run(ORACLE_DOT_BIN, [`-K${engine}`, '-Txdot', file], { GVBINDIR: gvbindir });
  const node = await run('node', ['test/tools/bd-job.ts', bundle, file, engine, 'xdot'], {});
  const failure = native.failure ?? node.failure;
  if (failure !== null) return `HARNESS ERROR\t${failure}`;
  const [port = '', portErr = ''] = node.out.split(STDERR_MARK);
  const nativeDiagnostics = diagnostics(native.err);
  const diag = `diag native=${nativeDiagnostics} port=${diagnostics(portErr + node.err)}`;
  if (port === '') return `HARNESS ERROR\tthe port drew nothing\t${diag}`;
  if (native.out !== '') return compared(port, native.out, diag);
  if (nativeDiagnostics === 0) return `HARNESS ERROR\tnative drew nothing: ${native.err.split('\n')[0]}`;
  return `no native output (render skip)\t${diag}`;
}

const queue = Object.entries(IDS).flatMap(([engine, ids]) => ids.map((id) => [engine, id] as const));
const rows: string[] = [];
await Promise.all(Array.from({ length: LANES }, async () => {
  for (let job = queue.shift(); job !== undefined; job = queue.shift()) {
    rows.push(`${job.join('\t')}\t${await columns(...job)}`);
  }
}));
console.log(rows.sort().join('\n'));
if (rows.some((r) => r.includes('HARNESS ERROR'))) process.exitCode = 1;
