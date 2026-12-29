// SPDX-License-Identifier: EPL-2.0

/** The feature catalog behind the docs: its schema, its evidence and its cross references. */

import { readdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import {
  CATALOG_KINDS, catalogProblems, type FeatureEntry,
} from '../../docs-site/.vitepress/catalog/schema.js';
import { ARROW_NAMES } from '../../src/common/arrows.js';
import { COLOR_LIB } from '../../src/common/colorData.js';
import { Shapes } from '../../src/common/shapes.js';
import { parse, render, type OutputFormat } from '../../src/index.js';
import { ENGINES } from '../../docs-site/.vitepress/sample-fence.js';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '../..');
const CATALOG_DIR = join(ROOT, 'docs-site/.vitepress/catalog');

const load = (kind: string): FeatureEntry[] =>
  JSON.parse(readFileSync(join(CATALOG_DIR, `${kind}.json`), 'utf8')) as FeatureEntry[];

const CATALOG = CATALOG_KINDS.flatMap(load);
const names = (kind: string): string[] => load(kind).map((entry) => entry.name);

const GOOD: FeatureEntry = {
  id: 'attribute:planted', kind: 'attribute', name: 'planted', origin: 'graphviz',
  appliesTo: ['node'], engines: 'all', type: 'string', default: null, minimum: null,
  values: null, status: 'works', statusNote: null,
  evidence: { c: 'lib/common/input.c:1', port: 'src/index.ts:1', render: null },
  noVisibleEffect: null, assets: [], topic: null,
};
const planted = (change: object): string[] =>
  catalogProblems([{ ...GOOD, ...change } as FeatureEntry]);

describe('catalogProblems', () => {
  it('accepts a complete entry', () => {
    expect(catalogProblems([GOOD])).toEqual([]);
  });

  it('names an entry without evidence', () => {
    expect(planted({ evidence: { c: null, port: null, render: null } })).toEqual([
      'attribute:planted: no C evidence',
      'attribute:planted: no dot-engine evidence, neither a file:line nor a render',
    ]);
  });

  it.each([
    ['an unknown status', { status: 'fine' }, 'status "fine" is not one of works, partial, ignored, throws, removed'],
    ['a status without a note', { status: 'ignored' }, 'status "ignored" needs a statusNote'],
    ['an id that does not match', { name: 'other' }, 'id is not "attribute:other"'],
    ['an unknown place', { appliesTo: ['page'] }, 'appliesTo has "page"'],
    ['an unknown field', { extra: 1 }, 'unknown field "extra"'],
    ['a wrong field type', { minimum: 3 }, 'minimum is not a string or null'],
    ['a bad evidence location', { evidence: { ...GOOD.evidence, port: 'src/index.ts' } }, 'port evidence "src/index.ts" is not a file:line'],
    ['a docs task that is no issue number', { docsTask: 'soon' }, 'docsTask is not the number of an issue'],
    ['a type that is not in the catalog', { type: 'type:nosuch' }, 'type "type:nosuch" is not in the catalog'],
  ])('rejects %s', (_what, change, message) => {
    expect(planted(change)).toEqual([`attribute:planted: ${message}`]);
  });

  it('rejects a missing field', () => {
    const { topic: _topic, ...rest } = GOOD;
    expect(catalogProblems([rest as FeatureEntry])).toEqual(['attribute:planted: topic is missing']);
  });

  it('rejects an id that is used twice', () => {
    expect(catalogProblems([GOOD, GOOD])).toEqual(['attribute:planted: id is used 2 times']);
  });

  it('accepts the number of a docs task', () => {
    expect(planted({ docsTask: 123 })).toEqual([]);
  });

  it('asks for no C evidence for a dot-engine addition', () => {
    expect(planted({ origin: 'dot-engine', evidence: { ...GOOD.evidence, c: null } })).toEqual([]);
  });
});

describe('the catalog', () => {
  it('has a file for every kind and no other', () => {
    const files = readdirSync(CATALOG_DIR).filter((file) => file.endsWith('.json')).sort();
    expect(files).toEqual(CATALOG_KINDS.map((kind) => `${kind}.json`).sort());
  });

  it('matches the schema', () => {
    expect(catalogProblems(CATALOG)).toEqual([]);
  });

  it.each(CATALOG_KINDS.map((kind) => [kind]))('sorts %s by id', (kind) => {
    const ids = load(kind).map((entry) => entry.id);
    expect(ids).toEqual([...ids].sort());
  });

  it('points at dot-engine lines that exist', () => {
    const lineCount = new Map<string, number>();
    const missing = CATALOG.filter(({ evidence: { port } }) => {
      if (port === null) return false;
      const [file = '', line] = port.split(':');
      if (!lineCount.has(file)) {
        lineCount.set(file, readFileSync(join(ROOT, file), 'utf8').split('\n').length);
      }
      return Number(line) > lineCount.get(file)!;
    });
    expect(missing.map((entry) => entry.id)).toEqual([]);
  });
});

describe('the catalog against the tables in the code', () => {
  it('has every layout engine', () => {
    expect(names('engine')).toEqual(expect.arrayContaining([...ENGINES]));
  });

  it('has every arrow name', () => {
    expect(names('arrow')).toEqual(expect.arrayContaining([...ARROW_NAMES]));
  });

  it('has every shape', () => {
    expect(names('shape')).toEqual(expect.arrayContaining(Shapes.map(({ name }) => name)));
  });

  it('says works for exactly the formats that dot-engine writes', () => {
    const graph = parse('digraph { a }');
    const accepted = names('format').filter((name) => {
      try {
        return render(graph, name.replace('_', '-') as OutputFormat).length > 0;
      } catch (error) {
        expect((error as { code: string }).code).toBe('ERR_INVALID_ARG_VALUE');
        return false;
      }
    });
    const working = load('format').filter(({ status }) => status === 'works');
    expect(working.map(({ name }) => name)).toEqual(accepted);
  });

  it('has every colour name and scheme', () => {
    const listed = new Set(load('color').flatMap((entry) => entry.values ?? []));
    const known = COLOR_LIB.map(([name]) => name).map((name) => /^\/([^/]+)\//.exec(name)?.[1] ?? name);
    expect([...new Set(known)].filter((name) => name !== 'svg' && !listed.has(name))).toEqual([]);
  });
});
