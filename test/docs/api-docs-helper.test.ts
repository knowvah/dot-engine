// SPDX-License-Identifier: EPL-2.0
// Unit tests for test/helpers/api-docs.ts, the helper the #386 API-docs checks
// share: marker parsing, fence scanning, and the entry list, which must agree
// with package.json `exports` and typedoc.json `entryPoints`.
import { describe, expect, it } from 'vitest';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { docFences, ENTRIES, parseMarker } from '../helpers/api-docs.js';

const ROOT = fileURLToPath(new URL('../../', import.meta.url));

/** The fences of a one-page fixture with the given text. */
function fencesOf(text: string): ReturnType<typeof docFences> {
  const dir = mkdtempSync(join(tmpdir(), 'api-docs-helper-'));
  try {
    writeFileSync(join(dir, 'p.md'), text);
    return docFences(dir, 'p.md');
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

describe('parseMarker', () => {
  it('reads prelude and skip markers, and nothing else', () => {
    expect(parseMarker('<!-- ts-check: prelude declare const g: Graph; -->'))
      .toEqual({ kind: 'prelude', text: 'declare const g: Graph;' });
    expect(parseMarker('  <!-- ts-check: skip needs canvas -->')).toEqual({ kind: 'skip', reason: 'needs canvas' });
    expect(parseMarker('<!-- ts-check: skip -->')).toEqual({ kind: 'skip', reason: '' });
    expect(parseMarker('<!-- ts-check: prelude type F = () => 1; // --> x -->'))
      .toEqual({ kind: 'prelude', text: 'type F = () => 1; // --> x' });
    expect(parseMarker('<!-- ts-check: skp typo -->')).toBeNull();
    expect(parseMarker('<!-- ts-check: skip reason --> trailing')).toBeNull();
    expect(parseMarker('plain prose')).toBeNull();
  });
});

describe('docFences', () => {
  it('gives each fence its 1-based line, info, body and the marker just above it', () => {
    const fences = fencesOf([
      'Intro.',
      '<!-- ts-check: skip reason -->',
      '',
      '```ts',
      'a();',
      '```',
      '<!-- ts-check: prelude declare const x: 1; -->',
      'Prose between the marker and the fence.',
      '~~~js',
      'b();',
      '~~~',
      '````md',
      '```ts',
      'inner();',
      '```',
      '````',
      '```html',
      'unclosed',
    ].join('\n'));
    expect(fences).toEqual([
      { file: 'p.md', line: 4, info: 'ts', body: 'a();', marker: { kind: 'skip', reason: 'reason' } },
      { file: 'p.md', line: 9, info: 'js', body: 'b();', marker: null },
      { file: 'p.md', line: 12, info: 'md', body: '```ts\ninner();\n```', marker: null },
      { file: 'p.md', line: 17, info: 'html', body: 'unclosed', marker: null },
    ]);
  });
});

describe('ENTRIES', () => {
  it('matches package.json exports and typedoc.json entryPoints', () => {
    const pkg = JSON.parse(readFileSync(join(ROOT, 'package.json'), 'utf8')) as {
      name: string;
      exports: Record<string, { types: string }>;
    };
    const fromPackage = Object.fromEntries(
      Object.entries(pkg.exports).map(([sub, t]) => [
        sub === '.' ? pkg.name : `${pkg.name}/${sub.slice(2)}`,
        t.types.replace(/^\.\/dist\//, 'src/').replace(/\.d\.ts$/, '.ts'),
      ]),
    );
    expect(fromPackage).toEqual(ENTRIES);
    const typedoc = JSON.parse(readFileSync(join(ROOT, 'typedoc.json'), 'utf8')) as { entryPoints: string[] };
    expect(typedoc.entryPoints).toEqual(Object.values(ENTRIES));
  });
});
