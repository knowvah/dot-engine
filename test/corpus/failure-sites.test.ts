// SPDX-License-Identifier: EPL-2.0
// Fitness test for the failure-site registry (graceful-failure D5): every
// `throw new (Internal|Render)?Error` in src/ must be covered by a row of
// test/corpus/failure-sites.json, keyed by port file + symbol (never by line).
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { ORACLE_VERSION } from './oracle-paths.mjs';
import { createDefaultContext } from '../../src/gvc/default-context.js';
import {
  parseRegistry,
  scanPort,
  type FailureSiteRow,
  type PortSite,
} from '../tools/failure-sites/scan.js';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(HERE, '../..');
const REGISTRY_PATH = path.join(HERE, 'failure-sites.json');
const SRC_DIR = path.join(REPO, 'src');
const THROW_KINDS: ReadonlySet<string> = new Set(['throws-internal', 'throws-render', 'throws-error']);
const MAX_ORDINAL = 99;
/** The symbol of a site outside any function. */
const MODULE_SCOPE = '<module>';
const NOTE_REQUIRED: ReadonlySet<string> = new Set(['graceful', 'upstream-fix']);
/** C diagnostic kinds whose every row carries a verdict (#318 AD-3). */
const DIAGNOSTIC_KINDS: ReadonlySet<string> = new Set(['agerrorf', 'agwarningf', 'agerr-prev']);
/** A verdict note: the test that pins the port's text, why no input reaches it, or the issue that takes it. */
const VERDICT_NOTE = /^(test: |not needed: |deferred: #\d+)/;
/** The repo path a `test: <path>` note segment names (comma-separated lists allowed). */
const TEST_NOTE_PATH = /(?:^|; )test: ([^;(]+)/g;
/**
 * #318's remaining groups, as plans/issue-318-diagnostics-audit/README.md#remaining-groups
 * names them; a `deferred: #318 group <G>` note must name one.
 */
const REMAINING_GROUPS_318: ReadonlySet<string> = new Set(['engines', 'htmllex', 'images', 'plugins']);
/** #319's remaining groups (plans/issue-319-render-audit/README.md#remaining-groups). */
const REMAINING_GROUPS_319: ReadonlySet<string> = new Set(['pagination', 'attributes']);
const DIVERGENCES_DOC = 'docs/known-divergences.md';
const PART10 = `${DIVERGENCES_DOC}#native-crashes-and-heap-address-variation-part-10`;

/**
 * Seeded native-crash rows (A13, the four part-10 items, #266) and their divergence links.
 * emit_xdot's row left with #360: 16.1.3 skips a text op with no span (gvrender.c:389).
 */
const SEEDED: readonly (readonly [id: string, divergence: string])[] = [
  ['lib/common/emit.c#emit_background#native-crash#1', `${DIVERGENCES_DOC}#a13-freed-fill-in-the-background-replay`],
  ['lib/neatogen/stress.c#sparse_stress_subspace_majorization_kD#native-crash#1', PART10],
  ['lib/neatogen/stress.c#stress_majorization_kD_mkernel#native-crash#1', PART10],
  ['lib/fdpgen/layout.c#deriveGraph#native-crash#1', PART10],
  ['lib/neatogen/neatoinit.c#neato_layout#native-crash#1', PART10],
  ['lib/common/output.c#canon#native-crash#1', 'https://github.com/knowvah/dot-engine/issues/266'],
];

/** Throw sites whose port file + symbol no row names. Pure: no IO. */
export function unregisteredThrows(portSites: readonly PortSite[], rows: readonly FailureSiteRow[]): PortSite[] {
  const covered = new Set(rows.flatMap((r) => (r.port ? [`${r.port.file}#${r.port.symbol}`] : [])));
  return portSites.filter((s) => THROW_KINDS.has(s.kind) && !covered.has(`${s.file}#${s.symbol}`));
}

function walkSrc(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) return e.name === '__fixtures__' ? [] : walkSrc(p);
    return e.name.endsWith('.ts') && !e.name.endsWith('.test.ts') && !e.name.endsWith('.d.ts') ? [p] : [];
  });
}

function scanSrcThrows(): PortSite[] {
  return walkSrc(SRC_DIR)
    .sort()
    .flatMap((f) => scanPort(path.relative(REPO, f).split(path.sep).join('/'), readFileSync(f, 'utf8')));
}

const rawRegistry = JSON.parse(readFileSync(REGISTRY_PATH, 'utf8')) as unknown;
const registry = parseRegistry(rawRegistry);
const rows = registry.rows;
const ordinalOf = (id: string): number => Number(id.slice(id.lastIndexOf('#') + 1));

describe('unregisteredThrows', () => {
  it('reports file and symbol of a throw with no row', () => {
    const text = 'export function boom(): never {\n  throw new InternalError("x");\n}\n';
    const sites = scanPort('src/fixture/boom.ts', text);
    expect(unregisteredThrows(sites, rows).map((s) => `${s.file}#${s.symbol}`)).toEqual([
      'src/fixture/boom.ts#boom',
    ]);
  });

  it('accepts a throw once a row names its file and symbol', () => {
    const sites = scanPort('src/fixture/boom.ts', 'export function boom(): never {\n  throw new Error("x");\n}\n');
    const row: FailureSiteRow = {
      id: 'port#src/fixture/boom.ts#boom#1',
      c: null,
      port: { file: 'src/fixture/boom.ts', symbol: 'boom', behaviour: 'throws-error' },
      class: 'port-only',
      status: 'none',
      links: {},
      note: '',
    };
    expect(unregisteredThrows(sites, [row])).toEqual([]);
  });
});

describe('failure-sites.json', () => {
  it('is accepted by parseRegistry', () => {
    expect(registry.generatedFrom.oracle).toBe(ORACLE_VERSION);
    // parseRegistry stamps ORACLE_VERSION itself, so also read what the file on disk records.
    expect(rawRegistry).toMatchObject({
      generatedFrom: { oracle: ORACLE_VERSION, cRoot: `graphviz-${ORACLE_VERSION}/lib` },
    });
    expect(rows.length).toBeGreaterThan(SEEDED.length);
  });

  it('has a row for every throw in src/', () => {
    const missing = unregisteredThrows(scanSrcThrows(), rows).map((s) => `${s.file}#${s.symbol}`);
    expect(missing).toEqual([]);
  });

  it('names a port symbol its file still has', () => {
    const source = new Map<string, string>();
    const text = (file: string): string => {
      const full = path.join(REPO, file);
      if (!source.has(file)) source.set(file, existsSync(full) ? readFileSync(full, 'utf8') : '');
      return source.get(file)!;
    };
    const gone = rows.filter((r) => {
      if (r.port === null || r.port.symbol === MODULE_SCOPE) return false;
      const name = r.port.symbol.split('.').at(-1)!;
      return !new RegExp(`(?<![\\w$])${name.replace(/[\\^$.*+?()[\]{}|]/g, '\\$&')}(?![\\w$])`).test(text(r.port.file));
    });
    expect(gone.map((r) => `${r.id}: ${r.port!.file} ${r.port!.symbol}`)).toEqual([]);
  });

  it('has unique ids', () => {
    const ids = rows.map((r) => r.id);
    expect(ids.filter((id, i) => ids.indexOf(id) !== i)).toEqual([]);
  });

  it('has line-free ids that end in a small ordinal', () => {
    const bad = rows.filter((r) => {
      const n = ordinalOf(r.id);
      const lineSeg = r.c !== null && r.c.line > MAX_ORDINAL && r.id.split('#').includes(String(r.c.line));
      return !Number.isInteger(n) || n < 1 || n > MAX_ORDINAL || lineSeg;
    });
    expect(bad.map((r) => r.id)).toEqual([]);
  });

  it('gives every graceful or upstream-fix row a non-empty note', () => {
    const bare = rows.filter((r) => NOTE_REQUIRED.has(r.class) && r.note.trim() === '');
    expect(bare.map((r) => r.id)).toEqual([]);
  });

  it('gives every diagnostic site a verdict: mirror, or a test, not-needed or deferred note', () => {
    const open = rows.filter(
      (r) => r.c !== null && DIAGNOSTIC_KINDS.has(r.c.kind) && r.class !== 'mirror' && !VERDICT_NOTE.test(r.note),
    );
    expect(open.map((r) => r.id)).toEqual([]);
  });

  it('names one of #318\'s remaining groups on every #318 deferral', () => {
    const groups = rows
      .filter((r) => r.note.startsWith('deferred: #318'))
      .map((r) => /^deferred: #318 group (\w+)/.exec(r.note)?.[1] ?? r.note);
    expect(groups.filter((g) => !REMAINING_GROUPS_318.has(g))).toEqual([]);
  });

  it('names one of #319\'s remaining groups on every #319 deferral', () => {
    const groups = rows
      .filter((r) => r.note.startsWith('deferred: #319'))
      .map((r) => /^deferred: #319 group (\w+)/.exec(r.note)?.[1] ?? r.note);
    expect(groups.filter((g) => !REMAINING_GROUPS_319.has(g))).toEqual([]);
  });

  it('names only test files that exist in every `test:` note', () => {
    const missing = rows.flatMap((r) =>
      [...r.note.matchAll(TEST_NOTE_PATH)]
        .flatMap((m) => m[1]!.split(',').map((t) => t.trim()))
        .filter((t) => !existsSync(path.join(REPO, t)))
        .map((t) => `${r.id}: ${t}`));
    expect(missing).toEqual([]);
  });

  it('repeats no `; `-joined segment within a note', () => {
    const repeated = rows.filter((r) => {
      const segs = r.note.split('; ').filter((x) => x !== '');
      return new Set(segs).size !== segs.length;
    });
    expect(repeated.map((r) => r.id)).toEqual([]);
  });

  it.each(SEEDED)('seeds native-crash row %s', (id, divergence) => {
    const row = rows.find((r) => r.id === id);
    expect(row?.c?.kind).toBe('native-crash');
    expect(row?.links.divergence).toBe(divergence);
    expect(row?.class).toBe('graceful');
    expect(row?.status).toBe('none');
    expect(row?.port?.behaviour).toBe('renders');
    expect(row?.note.trim()).not.toBe('');
  });
});

/** C's LAYOUT_NOT_REQUIRED devices (gvrender_core_dot.c:device_features_canon,
 * gvrender_core_json.c:device_features_json_nop). */
const LAYOUT_NOT_REQUIRED_FORMATS = ['canon', 'dot_json', 'xdot_json'] as const;

// The three emit.c#gvRenderJobs rows are "not needed" because the port has no
// LAYOUT_NOT_REQUIRED device and bestRenderer rejects an unknown format; this
// fails when either premise stops holding, so the rows get revisited.
describe('emit.c#gvRenderJobs not-needed premises (#319)', () => {
  const ctx = createDefaultContext();

  it.each(LAYOUT_NOT_REQUIRED_FORMATS)('registers no %s device (agerrorf#1, #2)', (format) => {
    expect(() => ctx.bestRenderer(format)).toThrow(TypeError);
  });

  it('rejects an unknown format before any render job (agerrorf#3)', () => {
    expect(() => ctx.bestRenderer('no-such-format')).toThrow(TypeError);
  });
});
