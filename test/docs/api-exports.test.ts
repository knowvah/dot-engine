// SPDX-License-Identifier: EPL-2.0
// #386 (decisions.md AD-1): every name the three package entries export,
// values and types, taken from the type checker, must appear as a whole word
// in an inline code span or a code fence of the API guide or the types page.
// An export added to any entry fails here until it is documented.
// Code review: any whole-word mention in any span or fence counts, so a
// common export name can pass on an incidental mention. Revisit if an
// export ships undocumented with this check green.
import { describe, expect, it } from 'vitest';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { docFences, ENTRIES, publicExports, type EntrySpecifier } from '../helpers/api-docs.js';

const ROOT = fileURLToPath(new URL('../../', import.meta.url));
const PAGES = ['docs-site/guide/api.md', 'docs-site/guide/types.md'];

/** Inline code spans of any backtick run length (as `stripInlineCode` matches them). */
const CODE_SPAN = /(`+)([\s\S]*?[^`])\1(?!`)/g;

/** The text of every code span and fence body of the pages. */
function codeText(root: string, pages: readonly string[]): string {
  const parts: string[] = [];
  for (const page of pages) {
    const fences = docFences(root, page);
    parts.push(...fences.map((f) => f.body));
    // Fence bodies are already in; drop them before looking for spans so a
    // backtick inside a fence does not pair with one in the prose.
    const lines = readFileSync(join(root, page), 'utf8').split('\n');
    for (const f of fences) {
      // Code review: an empty fence body splits to one line, so the loop
      // blanks one line past the closer. Revisit if the pages gain an empty
      // fence.
      const bodyLines = f.body.split('\n').length;
      for (let i = f.line - 1; i <= f.line + bodyLines && i < lines.length; i++) lines[i] = '';
    }
    for (const m of lines.join('\n').matchAll(CODE_SPAN)) parts.push(m[2] ?? '');
  }
  return parts.join('\n');
}

/** Whether `name` occurs in `text` as a whole identifier. */
function mentions(text: string, name: string): boolean {
  // An ES2022 export name may be any string (`export { x as "a.b" }`), so
  // escape every regex metacharacter, not only `$`.
  const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return new RegExp(`(?<![\\w$])${escaped}(?![\\w$])`).test(text);
}

/** One TypeScript program serves both suites below. */
const EXPORTS = publicExports(ROOT);

describe('every public export is documented in api.md or types.md', () => {
  const code = codeText(ROOT, PAGES);
  for (const entry of Object.keys(ENTRIES) as EntrySpecifier[]) {
    it(entry, () => {
      const own = EXPORTS.filter((e) => e.entry === entry);
      const missing = own.filter((e) => !mentions(code, e.name)).map((e) => `${e.name} (${e.kind})`);
      expect(own.length, `${entry} exports nothing: check ENTRIES`).toBeGreaterThan(0);
      expect(missing, `exported by ${entry} but in no code span or fence of ${PAGES.join(' or ')}`).toEqual([]);
    });
  }
});

// #407 and #426: the types public members refer to, at the entry of the member
// that uses them (plans/issue-407-export-types/decisions.md AD-3,
// plans/issue-426-public-types/decisions.md AD-1). The root entry re-exports
// `/api` and `/render`, so it has all of them. That only the six enums of
// ROOT_ENUMS are runtime exports is checked by the lists in src/entry.test.ts.
const API_TYPES = [
  'Node', 'Edge', 'GraphInfo', 'GraphKind', 'AttrKind', 'IdMap',
  'AttrMap', 'EdgeInfo', 'NodeInfo', 'EdgeList', 'Box', 'Point', 'Port', 'Spline', 'Bezier',
  'LayoutParams', 'FontnameKind', 'RatioKind', 'RankTable', 'RankEntry', 'AdjMatrix', 'ArrowDrawOp',
  'NodeAlgData', 'DotAlgData', 'NeatoAlgData', 'FdpAlgData', 'FdpDndata', 'CircoNData', 'CircoCData',
  'TwopiAlgData', 'OsageAlgData', 'PatchworkAlgData',
];
const RENDER_TYPES = [
  'XdotRect', 'XdotPolyline', 'XdotText', 'XdotFont', 'XdotImage', 'XdotLinearGrad', 'XdotRadialGrad',
  'XdotPoint', 'XdotAlign', 'XdotColorStop',
];
const ROOT_ENUMS = ['EmitState', 'ObjType', 'MapShape', 'LabelType', 'PenType', 'FillType'];
const ROOT_TYPES = [
  'DotEngineErrorOptions', 'Expectation', 'DebugOptions', 'LayoutEngine', 'RendererPlugin', 'SvgParserLike',
  'AnyExpectation', 'ClassExpectation', 'EndExpectation', 'LiteralExpectation', 'OtherExpectation',
  'ClassParts', 'ClassRange', 'RenderJob', 'ObjState', 'TextlabelT', 'TextSpan', 'DebugRecord', 'GVColor',
  ...ROOT_ENUMS,
];
const NAMED_TYPES: Record<EntrySpecifier, string[]> = {
  '@knowvah/dot-engine': [...ROOT_TYPES, ...API_TYPES, ...RENDER_TYPES],
  '@knowvah/dot-engine/api': API_TYPES,
  '@knowvah/dot-engine/render': RENDER_TYPES,
  // Its public members use only types that the entry exports itself.
  '@knowvah/dot-engine/topfish': [],
};

describe('the types public members refer to are exported (#407, #426)', () => {
  for (const entry of Object.keys(ENTRIES) as EntrySpecifier[]) {
    it(entry, () => {
      const names = NAMED_TYPES[entry];
      const found = EXPORTS.filter((e) => e.entry === entry && names.includes(e.name)).map((e) => e.name);
      expect(found.sort()).toEqual([...names].sort());
    });
  }
});

describe('code-span rule', () => {
  it('counts names in spans and fences only, as whole words', () => {
    const dir = mkdtempSync(join(tmpdir(), 'api-exports-'));
    let text: string;
    try {
      writeFileSync(join(dir, 'p.md'), 'Foo in prose, `Bar` in a span.\n\n```ts\nconst Baz = `x`;\n```\n\n`QuxLong`\n');
      text = codeText(dir, ['p.md']);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
    expect(mentions(text, 'Bar')).toBe(true);
    expect(mentions(text, 'Baz')).toBe(true);
    expect(mentions(text, 'Foo')).toBe(false);
    expect(mentions(text, 'Qux')).toBe(false);
    expect(mentions('$x', 'x')).toBe(false);
  });
});
