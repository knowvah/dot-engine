// SPDX-License-Identifier: EPL-2.0
// #386 (decisions.md AD-4): typedoc must find a comment on every public member
// of the three entries. `--emit none` writes nothing; `notExported` is off
// because the unexported types it names await a ruling (AD-7), not comments.
import { describe, expect, it } from 'vitest';
import { spawnSync } from 'node:child_process';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('../../', import.meta.url));
const TYPEDOC = join(ROOT, 'node_modules/.bin/typedoc');
const TIMEOUT_MS = 120_000;
const ARGS = [
  '--emit', 'none',
  '--validation.notExported', 'false',
  '--validation.notDocumented',
  '--treatValidationWarningsAsErrors',
  '--logLevel', 'Warn',
];

/** Strips ANSI colour codes from typedoc's output. */
function plain(text: string): string {
  return text.replace(/\u001b\[[0-9;]*m/g, '');
}

describe('typedoc finds a comment on every public member', () => {
  it('exits 0 with no warning', () => {
    const run = spawnSync(TYPEDOC, ARGS, { cwd: ROOT, encoding: 'utf8', timeout: TIMEOUT_MS });
    const output = plain(`${run.stdout}\n${run.stderr}`);
    const lines = output.split('\n').filter((l) => /\[(warning|error)\]/.test(l));
    expect(run.error).toBeUndefined();
    expect(lines).toEqual([]);
    // A compile error is printed without a [warning]/[error] prefix.
    expect(run.status, output).toBe(0);
  }, TIMEOUT_MS);
});
