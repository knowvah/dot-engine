// SPDX-License-Identifier: EPL-2.0
// #386 (decisions.md AD-4), #407: typedoc must find a comment on every public
// member of the three entries, and every type a public member refers to must be
// exported (#426 ruled: all of them, so there is no list of exceptions).
// `--emit none` writes nothing. `intentionallyNotDocumented` in typedoc.json
// names the members that cannot carry a comment, because peggy generates the
// file that declares them; typedoc also warns about an entry there that is not
// needed.
import { describe, expect, it } from 'vitest';
import { spawnSync } from 'node:child_process';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('../../', import.meta.url));
const TYPEDOC = join(ROOT, 'node_modules/.bin/typedoc');
const TIMEOUT_MS = 120_000;
const ARGS = [
  '--emit', 'none',
  '--validation.notExported',
  '--validation.notDocumented',
  '--treatValidationWarningsAsErrors',
  '--logLevel', 'Warn',
];

const REMEDY = 'A type that is "not included in the documentation": export it from the entry of the '
  + 'member that uses it, and document it in docs-site/guide/types.md (#426). '
  + 'An intentionallyNotDocumented entry that is reported as not needed: remove it from typedoc.json.';

/** Strips ANSI colour codes from typedoc's output. */
function plain(text: string): string {
  return text.replace(/\u001b\[[0-9;]*m/g, '');
}

describe('typedoc finds every public member commented and every type exported', () => {
  it('exits 0 with no warning', () => {
    const run = spawnSync(TYPEDOC, ARGS, { cwd: ROOT, encoding: 'utf8', timeout: TIMEOUT_MS });
    const output = plain(`${run.stdout}\n${run.stderr}`);
    const lines = output.split('\n').filter((l) => /\[(warning|error)\]/.test(l));
    expect(run.error).toBeUndefined();
    // The output goes in the message: typedoc names an unneeded exclusion on a
    // line of its own, which `lines` lacks.
    expect(lines, `${REMEDY}\n${output}`).toEqual([]);
    // A compile error is printed without a [warning]/[error] prefix.
    expect(run.status, output).toBe(0);
  }, TIMEOUT_MS);
});
