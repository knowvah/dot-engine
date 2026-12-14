// SPDX-License-Identifier: EPL-2.0
// Fitness test (issue #318 AD-6): `agerr`, `agerrorf` and `agwarningf` finish
// the line themselves (src/common/agerr.ts AD-7), so a message literal that
// keeps C's trailing `\n` prints an extra empty line (#246). Every such call in
// src/ must drop it; `agerrPartial` (a held partial line) is exempt.
//
// Limits: a regex scan, not a parser. It reads the last string literal of the
// message argument written in the call itself, so it does not see a message
// passed as an identifier or built by a call (`agwarningf(msg)`), a call made
// through an alias (`const w = agwarningf`), or a template literal whose
// `${…}` holds a backtick (the literal ends early). It matches the two-char
// escape `\n`, not a raw newline inside a template, and it would flag `\\n`
// (an escaped backslash before `n`). Such sites need a review, not this test.
import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { stripNonCode } from '../tools/failure-sites/scan.js';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(HERE, '../..');
const SRC_DIR = path.join(REPO, 'src');
const CALL_RE = /(?<![\w.$])(agerrorf|agwarningf|agerr)\s*\(/g;
const LITERAL_RE = /'[^'\n]*'|"[^"\n]*"|`[^`]*`/g;
const NEWLINE_ESCAPE = '\\n';

/** End of the argument starting at `from`: the top-level `,` or the call's `)`. */
function argEnd(code: string, from: number): number {
  let depth = 0;
  for (let i = from; i < code.length; i++) {
    const ch = code[i];
    if (ch === '(' || ch === '[' || ch === '{') depth++;
    else if (ch === ')' || ch === ']' || ch === '}') {
      if (depth-- === 0) return i;
    } else if (ch === ',' && depth === 0) return i;
  }
  return code.length;
}

function lineAt(text: string, idx: number): number {
  return text.slice(0, idx).split('\n').length;
}

/**
 * `file:line` of every agerr-family call whose message argument's last string
 * literal ends in `\n`. Pure: the caller reads the file.
 */
export function trailingNewlineCalls(file: string, text: string): string[] {
  const code = stripNonCode(text);
  return [...code.matchAll(CALL_RE)].flatMap((m) => {
    let start = m.index + m[0].length;
    if (m[1] === 'agerr') start = argEnd(code, start) + 1;
    const end = argEnd(code, start);
    const literals = [...code.slice(start, end).matchAll(LITERAL_RE)];
    const last = literals.at(-1);
    if (last === undefined) return [];
    const bodyEnd = start + last.index + last[0].length - 1;
    const body = text.slice(start + last.index + 1, bodyEnd);
    return body.endsWith(NEWLINE_ESCAPE) ? [`${file}:${lineAt(text, m.index)}`] : [];
  });
}

function walkSrc(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) return e.name === '__fixtures__' ? [] : walkSrc(p);
    return e.name.endsWith('.ts') && !e.name.endsWith('.test.ts') && !e.name.endsWith('.d.ts') ? [p] : [];
  });
}

describe('trailingNewlineCalls', () => {
  it('flags string, template and concatenated literals ending in \\n', () => {
    const text = [
      "agwarningf('a\\n');",
      'agerrorf(`b ${x}\\n`);',
      "agerr('warning', 'c ' + x + '\\n');",
      'agerrorf(',
      "  'd\\n',",
      ");",
    ].join('\n');
    expect(trailingNewlineCalls('f.ts', text)).toEqual(['f.ts:1', 'f.ts:2', 'f.ts:3', 'f.ts:4']);
  });

  it('accepts literals without \\n, agerrPartial, comments and the level argument', () => {
    const text = [
      "agwarningf('a');",
      "agerrPartial('warning', 'held\\n');",
      "// agwarningf('comment\\n');",
      "agerr('prev', `x ${y}`);",
      "obj.agwarningf('method\\n');",
      "agwarningf(msg);",
    ].join('\n');
    expect(trailingNewlineCalls('f.ts', text)).toEqual([]);
  });
});

describe('src/ agerr literals', () => {
  it('end without a newline', () => {
    const hits = walkSrc(SRC_DIR)
      .sort()
      .flatMap((f) => trailingNewlineCalls(path.relative(REPO, f).split(path.sep).join('/'), readFileSync(f, 'utf8')));
    expect(hits).toEqual([]);
  });
});
