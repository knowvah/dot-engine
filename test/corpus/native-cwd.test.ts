// SPDX-License-Identifier: EPL-2.0
//
// Fitness test (issue #314): every native render of a corpus input runs with
// the corpus root as its working directory. Native resolves a relative image
// name (`image=`, `shapefile=`, `imagepath=`) against its cwd, and the corpus
// names its images relative to `tests/`, as upstream's own test suite runs
// them. A spawn that inherits the repository root renders those inputs
// without their images (or fails: a missing image is an error on 16.1.2).
//
// The scan covers test/corpus/*.{ts,mjs} except tests; test/golden and
// test/tools run no corpus input and are not scanned. A native spawn is a
// call whose command is the oracle binary (`DOT_BIN`, `dotBin`, `o.dotBin`,
// `ORACLE_DOT_BIN`), directly or through a file's `spawnCapture` /
// `decodeSpawn` helper. It must pass `cwd:` a corpus-root name: `ROOT` or
// `CORPUS` declared from `ORACLE_CORPUS_ROOT` (with or without the
// `CORPUS_ROOT` override), or `ORACLE_CORPUS_ROOT` itself; a helper must pass
// on `opts.cwd`. Exempt: `-V` as the whole argument list (reads no file) and
// oracle-env.ts's stdin preflight (`input: PREFLIGHT_INPUT`, no input path).

import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const CORPUS_DIR = fileURLToPath(new URL('./', import.meta.url));
const SOURCE_RE = /\.(ts|mjs)$/;
const TEST_RE = /\.test\.ts$/;
const NATIVE_BIN = String.raw`(?:DOT_BIN|dotBin|o\.dotBin|ORACLE_DOT_BIN)\b`;
/** A call whose first argument is the native binary. */
const NATIVE_CALL_RE = new RegExp(
  String.raw`\b(?:spawnCapture|decodeSpawn|spawnSync|execFileSync|execFile|spawn)\(\s*${NATIVE_BIN}`, 'g');
/** A helper's own spawn of its command parameter. */
const HELPER_SPAWN_RE = /\b(?:spawn|spawnSync|execFileSync|execFile)\(\s*(?:cmd|command)\b/g;
/** A native call routed through a local helper. */
const HELPER_CALL_RE = new RegExp(String.raw`\b(?:spawnCapture|decodeSpawn)\(\s*${NATIVE_BIN}`);
/** A native call's cwd: a corpus-root name. */
const NATIVE_CWD_RE = /\bcwd\s*:\s*(ROOT|CORPUS|ORACLE_CORPUS_ROOT)\b/;
/** A helper's cwd: the option its caller passed. */
const HELPER_CWD_RE = /\bcwd\s*:\s*opts\.cwd\b/;
/** `-V` as the whole argument list: reads no file. */
const VERSION_ONLY_RE = /,\s*\[\s*'-V'\s*\]/;
/** oracle-env.ts's preflight feeds its graph on stdin, with no input path. */
const PREFLIGHT_RE = /\binput\s*:\s*PREFLIGHT_INPUT\b/;
const PREFLIGHT_FILE = 'oracle-env.ts';
/** The root constant itself; any other cwd name must be declared from it. */
const ORACLE_ROOT = 'ORACLE_CORPUS_ROOT';
/** `process.env.CORPUS_ROOT ?? ` or `process.env['CORPUS_ROOT'] ?? `. */
const ENV_OVERRIDE_RE = /^process\.env(?:\.CORPUS_ROOT|\['CORPUS_ROOT'\])\s*\?\?\s*/;
/** How many `const A = B` hops a root name may take to reach ORACLE_ROOT. */
const MAX_ROOT_HOPS = 3;
const CHILD_PROCESS_RE = /\bnode:child_process\b|\bfrom 'child_process'/;
const NAMES_BIN_RE = /\b(?:DOT_BIN|ORACLE_DOT_BIN|dotBin)\b/;

/** The text of the call whose `(` is at `open`, through its matching `)`. */
function callText(src: string, open: number): string {
  let depth = 0;
  for (let i = open; i < src.length; i++) {
    const c = src[i];
    if (c === '(') depth++;
    else if (c === ')' && --depth === 0) return src.slice(open, i + 1);
  }
  return src.slice(open);
}

function lineOf(src: string, index: number): number {
  return src.slice(0, index).split('\n').length;
}

/** Whether `name` is the corpus root: ORACLE_ROOT, or declared from it. */
function isCorpusRoot(src: string, name: string): boolean {
  let current = name;
  for (let hop = 0; hop <= MAX_ROOT_HOPS; hop++) {
    if (current === ORACLE_ROOT) return true;
    const decl = new RegExp(String.raw`\bconst ${current}\s*=\s*([^;\n]+);`).exec(src);
    if (!decl) return false;
    current = decl[1]!.trim().replace(ENV_OVERRIDE_RE, '');
  }
  return false;
}

function exempt(call: string, file: string): boolean {
  return VERSION_ONLY_RE.test(call) || (file === PREFLIGHT_FILE && PREFLIGHT_RE.test(call));
}

/** 1-based lines of native spawns in `src` (file `file`) without a corpus-root cwd. */
export function nativeSpawnsWithoutCwd(src: string, file: string): number[] {
  const lines: number[] = [];
  for (const m of src.matchAll(NATIVE_CALL_RE)) {
    const call = callText(src, m.index + m[0].indexOf('('));
    if (exempt(call, file)) continue;
    const cwd = NATIVE_CWD_RE.exec(call);
    if (!cwd || !isCorpusRoot(src, cwd[1]!)) lines.push(lineOf(src, m.index));
  }
  // A native helper call's cwd only reaches native if the helper passes it on.
  if (HELPER_CALL_RE.test(src)) {
    for (const m of src.matchAll(HELPER_SPAWN_RE)) {
      const call = callText(src, m.index + m[0].indexOf('('));
      if (!HELPER_CWD_RE.test(call)) lines.push(lineOf(src, m.index));
    }
  }
  return lines.sort((a, b) => a - b);
}

function corpusSources(): { file: string; src: string }[] {
  return readdirSync(CORPUS_DIR)
    .filter((f) => SOURCE_RE.test(f) && !TEST_RE.test(f))
    .sort()
    .map((file) => ({ file, src: readFileSync(join(CORPUS_DIR, file), 'utf8') }));
}

describe('native runs from the corpus root (#314)', () => {
  const sources = corpusSources();

  it('every native spawn of a corpus input in test/corpus runs from the corpus root', () => {
    const offenders = sources.flatMap(({ file, src }) =>
      nativeSpawnsWithoutCwd(src, file).map((l) => `test/corpus/${file}:${l}`),
    );
    expect(offenders, 'native must run with cwd = the corpus root (#314)').toEqual([]);
  });

  it('finds a native spawn in every file that can spawn the oracle (the scan is not vacuous)', () => {
    const canSpawn = sources
      .filter(({ src }) => CHILD_PROCESS_RE.test(src) && NAMES_BIN_RE.test(src))
      .map(({ file }) => file);
    const found = sources
      .filter(({ src }) => [...src.matchAll(NATIVE_CALL_RE)].length > 0)
      .map(({ file }) => file);
    expect(canSpawn).not.toEqual([]);
    expect(found).toEqual(canSpawn);
  });
});

describe('nativeSpawnsWithoutCwd', () => {
  const ROOT_DECL = 'const CORPUS = process.env.CORPUS_ROOT ?? ORACLE_CORPUS_ROOT;';
  const WITH_CWD = [
    ROOT_DECL,
    "const r = spawnSync(DOT_BIN, ['-K', engine, '-Txdot', path], {",
    "  env: { ...process.env, GVBINDIR }, encoding: 'utf8',",
    '  cwd: CORPUS,',
    '});',
  ].join('\n');

  it('passes a native spawn that runs from the corpus root', () => {
    expect(nativeSpawnsWithoutCwd(WITH_CWD, 'walk.ts')).toEqual([]);
  });

  it('reports a native spawn with its cwd removed, by line', () => {
    expect(nativeSpawnsWithoutCwd(WITH_CWD.replace('  cwd: CORPUS,\n', ''), 'walk.ts')).toEqual([2]);
  });

  it('reports a native spawn whose cwd is not the corpus root', () => {
    expect(nativeSpawnsWithoutCwd(WITH_CWD.replace('cwd: CORPUS', 'cwd: REPO'), 'walk.ts')).toEqual([2]);
  });

  it('follows the root name to ORACLE_CORPUS_ROOT, through an alias and either env form', () => {
    const alias = [
      'const CORPUS_DEFAULT = ORACLE_CORPUS_ROOT;',
      "const CORPUS = process.env['CORPUS_ROOT'] ?? CORPUS_DEFAULT;",
      "spawnSync(DOT_BIN, ['-Tsvg', abs], { cwd: CORPUS });",
    ].join('\n');
    expect(nativeSpawnsWithoutCwd(alias, 'walk.ts')).toEqual([]);
    expect(nativeSpawnsWithoutCwd("spawnSync(DOT_BIN, [abs], { cwd: ORACLE_CORPUS_ROOT });", 'w.ts')).toEqual([]);
    expect(nativeSpawnsWithoutCwd(WITH_CWD.replace(ROOT_DECL, "const CORPUS = '/elsewhere';"), 'w.ts'))
      .toEqual([2]);
    expect(nativeSpawnsWithoutCwd(WITH_CWD.replace(ROOT_DECL, ''), 'w.ts')).toEqual([2]);
  });

  it('reports a spawnCapture of native without cwd, across a line break', () => {
    const src = 'x;\nawait spawnCapture(\n  DOT_BIN, [abs], env, BUDGET_MS,\n);\n';
    expect(nativeSpawnsWithoutCwd(src, 'walk.ts')).toEqual([2]);
  });

  it('reports a helper that drops the cwd its native caller passes', () => {
    const src = [
      'const ROOT = process.env.CORPUS_ROOT ?? ORACLE_CORPUS_ROOT;',
      'function spawnCapture(cmd, args, env, ms, opts = {}) {',
      '  const child = spawn(cmd, args, { env, detached: true });',
      '}',
      "spawnCapture(o.dotBin, ['-Tsvg', abs], env, MS, { cwd: ROOT });",
    ].join('\n');
    expect(nativeSpawnsWithoutCwd(src, 'walk.ts')).toEqual([3]);
    const passes = src.replace('detached: true', 'detached: true, cwd: opts.cwd');
    expect(nativeSpawnsWithoutCwd(passes, 'walk.ts')).toEqual([]);
    expect(nativeSpawnsWithoutCwd(src.replace('detached: true', 'detached: true, cwd: REPO'), 'walk.ts'))
      .toEqual([3]);
  });

  it('checks a helper by any spawn function and either parameter name', () => {
    const src = [
      'function decodeSpawn(command, args, env, ms, opts = {}) {',
      '  return spawnSync(command, args, { env });',
      '}',
      'const ROOT = ORACLE_CORPUS_ROOT;',
      "decodeSpawn(DOT_BIN, ['-Tsvg', abs], env, MS, { cwd: ROOT });",
    ].join('\n');
    expect(nativeSpawnsWithoutCwd(src, 'walk.ts')).toEqual([2]);
  });

  it('exempts -V alone and the stdin preflight in oracle-env.ts, and ignores port spawns', () => {
    const src = [
      "spawnSync(dotBin, ['-V'], { env });",
      "spawnSync(dotBin, [`-K${engine}`, '-Tsvg'], { env, input: PREFLIGHT_INPUT });",
      "spawnCapture(tsx.cmd, args, process.env, budgetMs);",
    ].join('\n');
    expect(nativeSpawnsWithoutCwd(src, 'oracle-env.ts')).toEqual([]);
    expect(nativeSpawnsWithoutCwd(src, 'walk.ts')).toEqual([2]);
  });

  it('does not exempt -V among other arguments', () => {
    expect(nativeSpawnsWithoutCwd("spawnSync(DOT_BIN, ['-V', abs], { env });", 'walk.ts')).toEqual([1]);
  });
});
