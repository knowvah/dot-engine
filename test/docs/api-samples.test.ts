// SPDX-License-Identifier: EPL-2.0
// #386 (decisions.md AD-3): every sample in the README and the English guide
// that imports the package must type-check against `src/`: a `ts`/`js` fence
// whole, an `html` fence by its `<script type="module">` body. Each sample is
// its own module of one program. An HTML comment on the line just before a
// fence adjusts it: `<!-- ts-check: prelude <ts> -->` puts declarations in
// front of it, `<!-- ts-check: skip <reason> -->` leaves it out (the reason is
// required). A marker is one line, and its text runs to the last `-->` on it.
// Markers live in prose, so fence bodies, which the translated pages copy byte
// for byte, stay as they are. The packages the samples import (`canvas`,
// `dompurify`, the MathJax plugin) get ambient stubs, so those samples are checked too.
import { beforeAll, describe, expect, it } from 'vitest';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { compileVirtual, docFences, parseMarker, type DocFence } from '../helpers/api-docs.js';

const ROOT = fileURLToPath(new URL('../../', import.meta.url));
const GUIDE = 'docs-site/guide';
const SAMPLE_LANGS = new Set(['ts', 'js']);
const IMPORTS_PACKAGE = /from\s+['"]@knowvah\/dot-engine(?:\/[\w-]+)?['"]/;
const MODULE_SCRIPT = /^\s*<script type="module">\s*$/;
const SCRIPT_END = /^\s*<\/script>\s*$/;
const VIRTUAL_DIR = 'test/docs/.samples';
const TIMEOUT_MS = 60_000;

/**
 * The package-importing fences each page has (skipped ones included). A sample
 * that is added, removed or no longer found changes a count; update it with the
 * page.
 */
const SAMPLE_FENCES: Record<string, number> = {
  'README.md': 9,
  'docs-site/guide/api.md': 3,
  'docs-site/guide/browser.md': 5,
  'docs-site/guide/build-a-graph.md': 2,
  'docs-site/guide/errors.md': 3,
  'docs-site/guide/geometry.md': 1,
  'docs-site/guide/getting-started.md': 1,
  'docs-site/guide/images.md': 4,
  'docs-site/guide/migrate-from-c-cli.md': 3,
  'docs-site/guide/migrate-from-js-libs.md': 1,
  'docs-site/guide/recipes.md': 10,
  'docs-site/guide/render-formats.md': 2,
  'docs-site/guide/text-measurement.md': 2,
  'docs-site/guide/xdot-drawops.md': 2,
};

/** Stubs for the optional peers the samples import; not part of the check. */
const AMBIENT = `${VIRTUAL_DIR}/ambient.d.ts`;
const AMBIENT_TEXT = `declare module 'canvas' {
  export function createCanvas(width: number, height: number): { getContext(type: '2d'): CanvasRenderingContext2D };
}
declare module 'dompurify' {
  const DOMPurify: { sanitize(dirty: string, cfg?: { USE_PROFILES?: { svg?: boolean } }): string };
  export default DOMPurify;
}
declare module '@knowvah/dot-engine-mathjax' {
  export function createMathRenderer(): import('@knowvah/dot-engine').MathRenderer;
}
`;

/** README plus every English guide page. */
function samplePages(root: string): string[] {
  const guide = readdirSync(join(root, GUIDE)).filter((f) => f.endsWith('.md')).sort();
  return ['README.md', ...guide.map((f) => `${GUIDE}/${f}`)];
}

/** The fences of `pages` that import the package, any language, with their marker. */
function importingFences(root: string, pages: readonly string[]): DocFence[] {
  return pages.flatMap((p) => docFences(root, p)).filter((f) => IMPORTS_PACKAGE.test(f.body));
}

interface Sample {
  fence: DocFence;
  key: string;
  virtual: string;
  prelude: string;
  /** The checked code, and the fence body line (0-based) it starts on. */
  code: string;
  bodyOffset: number;
}

/** The code a fence checks: the whole body, or an html fence's module script. */
function sampleCode(fence: DocFence): { code: string; bodyOffset: number } | null {
  if (SAMPLE_LANGS.has(fence.info)) return { code: fence.body, bodyOffset: 0 };
  if (fence.info !== 'html') return null;
  const lines = fence.body.split('\n');
  const start = lines.findIndex((l) => MODULE_SCRIPT.test(l));
  const end = lines.findIndex((l, i) => i > start && SCRIPT_END.test(l));
  if (start < 0 || end < 0) return null;
  return { code: lines.slice(start + 1, end).join('\n'), bodyOffset: start + 1 };
}

function toSample(fence: DocFence): Sample | null {
  const found = sampleCode(fence);
  if (!found) return null;
  const key = `${fence.file}:${fence.line}`;
  const prelude = fence.marker?.kind === 'prelude' ? `${fence.marker.text}\n` : '';
  const virtual = `${VIRTUAL_DIR}/${fence.file.replace(/[/.]/g, '_')}_L${fence.line}.ts`;
  return { fence, key, virtual, prelude, ...found };
}

/** Doc line of a diagnostic on 1-based line `line` of a sample's virtual file. */
function docLine(s: Sample, line: number): string {
  const preludeLines = s.prelude === '' ? 0 : 1;
  if (line <= preludeLines) return `${s.key} (prelude)`;
  return `${s.fence.file}:${s.fence.line + s.bodyOffset + line - preludeLines}`;
}

/** Compiles the samples; returns their diagnostics by key, and the rest. */
function diagnose(root: string, samples: readonly Sample[]): { found: Map<string, string[]>; other: string[] } {
  const found = new Map<string, string[]>(samples.map((s) => [s.key, []]));
  const other: string[] = [];
  const files: Record<string, string> = { [AMBIENT]: AMBIENT_TEXT };
  const byVirtual = new Map(samples.map((s) => [s.virtual, s]));
  for (const s of samples) files[s.virtual] = `${s.prelude}${s.code}\n`;
  for (const d of compileVirtual(root, files)) {
    const s = byVirtual.get(d.file);
    if (s) found.get(s.key)?.push(`${docLine(s, d.line)} TS${d.code}: ${d.message}`);
    else other.push(`${d.file}:${d.line} TS${d.code}: ${d.message}`);
  }
  return { found, other };
}

/** Lines holding `ts-check:` that are not the marker of the fence right below them. */
function strandedMarkers(root: string, page: string, fences: readonly DocFence[]): string[] {
  const lines = readFileSync(join(root, page), 'utf8').split('\n');
  const used = new Set<number>();
  for (const f of fences.filter((x) => x.file === page && x.marker !== null)) {
    let i = f.line - 2;
    while (i >= 0 && (lines[i] ?? '').trim() === '') i--;
    used.add(i);
  }
  return lines.flatMap((l, i) =>
    l.includes('ts-check:') && (!used.has(i) || parseMarker(l) === null) ? [`${page}:${i + 1}`] : []);
}

describe('package-importing samples type-check', () => {
  const pages = samplePages(ROOT);
  const fences = importingFences(ROOT, pages);
  const checked = fences.filter((f) => f.marker?.kind !== 'skip');
  const samples = checked.map(toSample).filter((s): s is Sample => s !== null);
  let result = { found: new Map<string, string[]>(), other: [] as string[] };

  beforeAll(() => {
    result = diagnose(ROOT, samples);
  }, TIMEOUT_MS);

  it('finds the samples', () => {
    const counts = Object.fromEntries(
      pages.map((p) => [p, fences.filter((f) => f.file === p).length]).filter(([, n]) => n !== 0),
    );
    expect(counts, 'a sample was added, removed or no longer found; update SAMPLE_FENCES').toEqual(SAMPLE_FENCES);
  });

  it('checks every sample that is not skipped', () => {
    const unchecked = checked.filter((f) => toSample(f) === null).map((f) => `${f.file}:${f.line} (${f.info})`);
    expect(unchecked, 'no checkable code: use ts/js, an html module script, or a skip marker').toEqual([]);
  });

  it('has no diagnostic outside the samples', () => {
    expect(result.other).toEqual([]);
  });

  it('gives every skip marker a reason', () => {
    const bare = fences.filter((f) => f.marker?.kind === 'skip' && f.marker.reason === '');
    expect(bare.map((f) => `${f.file}:${f.line}`)).toEqual([]);
  });

  it('uses every ts-check marker', () => {
    const all = pages.flatMap((p) => docFences(ROOT, p));
    const stranded = pages.flatMap((p) => strandedMarkers(ROOT, p, all));
    expect(stranded, 'a ts-check marker that does not parse or has prose before its fence').toEqual([]);
  });

  pages.forEach((page) => {
    samples.filter((s) => s.fence.file === page).forEach((s, i) => {
      it(`${page} sample ${i + 1}`, () => {
        expect(result.found.get(s.key), s.key).toEqual([]);
      });
    });
  });
});

describe('the sample check reports drift', () => {
  it('maps a diagnostic to its doc line, after a prelude and inside an html script', () => {
    const at = (line: number, info: string, body: string, prelude?: string): DocFence => ({
      file: 'fixture.md', line, info, body, marker: prelude === undefined ? null : { kind: 'prelude', text: prelude },
    });
    const samples = [
      at(10, 'ts', "import { parse } from '@knowvah/dot-engine';\nparse(42);"),
      at(20, 'ts', "import { nope } from '@knowvah/dot-engine';", 'declare const x: number;'),
      at(30, 'html', "<div></div>\n<script type=\"module\">\n  import { parse } from '@knowvah/dot-engine';\n  parse(1);\n</script>"),
    ].map(toSample).filter((s): s is Sample => s !== null);
    const { found, other } = diagnose(ROOT, samples);
    expect(other).toEqual([]);
    expect(found.get('fixture.md:10')?.[0]).toMatch(/^fixture\.md:12 TS2345: /);
    expect(found.get('fixture.md:20')?.[0]).toMatch(/^fixture\.md:21 TS2305: /);
    expect(found.get('fixture.md:30')?.[0]).toMatch(/^fixture\.md:34 TS2345: /);
  }, TIMEOUT_MS);
});
