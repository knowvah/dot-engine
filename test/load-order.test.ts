// SPDX-License-Identifier: EPL-2.0
/**
 * Each entry point must load in a real ES module loader. Modules here import each other in
 * cycles, so a constant that one file reads while it loads may not exist yet. Vitest reads
 * such a constant as undefined and esbuild turns it into a `var`, so neither one fails.
 */
import { execFile } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import { expect, it } from 'vitest';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const LOADED = 'loaded';

it.concurrent.each([
  'src/index.ts',
  'src/api/index.ts',
  'src/render/index.ts',
  'src/topfish/index.ts',
  'src/layout/neato/fdp-adjust.ts',
])('%s loads first', async (file) => {
  const code = `await import('./${file}'); console.log('${LOADED}');`;
  const args = ['--import', 'tsx', '--input-type=module', '-e', code];
  const { stdout } = await promisify(execFile)(process.execPath, args, { cwd: ROOT });
  expect(stdout.trim()).toBe(LOADED);
}, 60_000);
