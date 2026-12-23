// SPDX-License-Identifier: EPL-2.0
// #386 (decisions.md AD-2): every declaration-only `ts` fence of the API guide
// and the types page must match the source. Each fence goes into `declare namespace D<line>`
// (classes into `C<line>`, so a doc class does not shadow the real type in the
// function signatures beside it) of one virtual module, and each documented
// name is checked against the real export by mutual assignability, plus equal
// member names (keyof) and equal parameter counts, so a doc that leaves out an
// optional field or parameter fails too; `any` on either side fails. A class is
// checked member by member (a method as its parameter tuple and return type,
// and as its whole overloaded type) and by its public member names.
import ts from 'typescript';
import { beforeAll, describe, expect, it } from 'vitest';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';
import {
  compileVirtual, docFences, publicExports, type DocFence, type VirtualDiagnostic,
} from '../helpers/api-docs.js';

const ROOT = fileURLToPath(new URL('../../', import.meta.url));
const PAGES = ['docs-site/guide/api.md', 'docs-site/guide/types.md'];
const VIRTUAL = 'test/docs/.api-signatures.check.ts';
const TIMEOUT_MS = 60_000;
/**
 * The declaration fences each page has. A fence that is added, removed, or
 * stops being declaration-only (see isDeclarationFence) changes a count, so it
 * cannot drop out of the check unnoticed. Update the count with the page.
 */
const CHECKED_FENCES: Record<string, number> = {
  'docs-site/guide/api.md': 17,
  'docs-site/guide/types.md': 34,
};

/**
 * Types the pages name that no entry exports (the AD-7 ruling, #407, decides
 * whether they become public). Imported from their modules so the fences
 * compile. Drop a name here once an entry exports it (TS2300 otherwise).
 */
const INTERNAL_TYPES: Record<string, string> = {
  Node: 'src/model/node.ts',
  Edge: 'src/model/edge.ts',
  DebugOptions: 'src/debug.ts',
  LayoutEngine: 'src/gvc/context.ts',
  RendererPlugin: 'src/gvc/context.ts',
  SvgParserLike: 'src/async/sanitize.ts',
  XdotRect: 'src/xdot/types.ts',
  XdotPolyline: 'src/xdot/types.ts',
  XdotText: 'src/xdot/types.ts',
  XdotFont: 'src/xdot/types.ts',
  XdotImage: 'src/xdot/types.ts',
  XdotLinearGrad: 'src/xdot/types.ts',
  XdotRadialGrad: 'src/xdot/types.ts',
};

// AD-2: a diagnostic code the check ignores is listed here with its reason.
// None is ignored, so there is no list; add one only with a reason.

const DECL_KINDS = new Set([
  ts.SyntaxKind.FunctionDeclaration,
  ts.SyntaxKind.ClassDeclaration,
  ts.SyntaxKind.InterfaceDeclaration,
  ts.SyntaxKind.TypeAliasDeclaration,
]);

/** A fence holds only declarations: no import, no statement, no initialized const. */
function isDeclarationFence(body: string): boolean {
  const sf = ts.createSourceFile('f.ts', body, ts.ScriptTarget.Latest, true);
  if (sf.statements.length === 0) return false;
  return sf.statements.every((s) =>
    DECL_KINDS.has(s.kind)
    || (ts.isVariableStatement(s) && s.declarationList.declarations.every((d) => d.initializer === undefined)));
}

/** The names a non-class declaration statement declares. */
function declaredNames(s: ts.Statement): string[] {
  if (ts.isVariableStatement(s)) {
    return s.declarationList.declarations.map((v) => {
      if (!ts.isIdentifier(v.name)) throw new Error(`unsupported binding pattern: ${v.getText()}`);
      return v.name.text;
    });
  }
  if ((ts.isFunctionDeclaration(s) || ts.isInterfaceDeclaration(s) || ts.isTypeAliasDeclaration(s)) && s.name) {
    return [s.name.text];
  }
  throw new Error(`unsupported declaration: ${ts.SyntaxKind[s.kind]}`);
}

interface Check {
  fence: DocFence;
  label: string;
  code: string;
}

/** `body` with the given statements replaced by spaces (newlines kept, so lines line up). */
function blankOut(body: string, sf: ts.SourceFile, drop: (s: ts.Statement) => boolean): string {
  let out = body;
  for (const s of sf.statements) {
    if (!drop(s)) continue;
    const a = s.getStart(sf);
    out = out.slice(0, a) + out.slice(a, s.end).replace(/[^\n]/g, ' ') + out.slice(s.end);
  }
  return out;
}

/** Alias of the one entry whose exports the root does not re-export (ADR-0009). */
const TOPFISH = 'Topfish';
const TOPFISH_ENTRY = '@knowvah/dot-engine/topfish';

/** `topfishNames`: the names that only {@link TOPFISH_ENTRY} exports. */
function checksFor(fence: DocFence, fileIndex: number, topfishNames: ReadonlySet<string>): { decls: string; checks: Check[] } {
  const sf = ts.createSourceFile('f.ts', fence.body, ts.ScriptTarget.Latest, true);
  const tag = `${fileIndex}_${fence.line}`;
  const d = `D${tag}`;
  const c = `C${tag}`;
  const checks: Check[] = [];
  const add = (label: string, code: string): void => {
    checks.push({ fence, label: `${label} (${fence.file}:${fence.line})`, code });
  };
  const seen = new Set<string>();
  let hasClass = false;
  for (const s of sf.statements) {
    if (ts.isClassDeclaration(s) && s.name) {
      hasClass = true;
      const name = s.name.text;
      if (s.members.some(ts.isConstructorDeclaration)) {
        add(`${name} constructor`, `check<CtorArgs<typeof ${c}.${name}>, CtorArgs<typeof E.${name}>>`);
      }
      add(`${name} members`, `checkKeys<${c}.${name}, E.${name}>`);
      const members = new Set<string>();
      for (const m of s.members) {
        if (!m.name || ts.isConstructorDeclaration(m)) continue;
        if (!ts.isIdentifier(m.name)) throw new Error(`${fence.file}:${fence.line}: unsupported member name in ${name}`);
        const k = m.name.text;
        if (members.has(k)) continue; // overloads
        members.add(k);
        add(`${name}.${k}`, `check<Sig<${c}.${name}['${k}']>, Sig<E.${name}['${k}']>>`);
        if (ts.isMethodDeclaration(m)) add(`${name}.${k} overloads`, `check<${c}.${name}['${k}'], E.${name}['${k}']>`);
      }
      continue;
    }
    for (const name of declaredNames(s)) {
      if (seen.has(name)) continue; // overloads
      seen.add(name);
      if (ts.isFunctionDeclaration(s) || ts.isVariableStatement(s)) {
        add(name, `check<typeof ${d}.${name}, typeof ${topfishNames.has(name) ? TOPFISH : 'E'}.${name}>`);
      } else add(name, `check<${d}.${name}, ${topfishNames.has(name) ? TOPFISH : 'T'}.${name}>`);
    }
  }
  const isClass = (s: ts.Statement): boolean => ts.isClassDeclaration(s);
  const parts = [`declare namespace ${d} {\n${blankOut(fence.body, sf, isClass)}\n}`];
  if (hasClass) parts.push(`declare namespace ${c} {\n${blankOut(fence.body, sf, (s) => !isClass(s))}\n}`);
  return { decls: parts.join('\n'), checks };
}

interface Built {
  source: string;
  /** Virtual line → fence and doc line (or the check that sits there). */
  owner: ({ fence: DocFence; docLine: number; label?: string } | null)[];
  fences: DocFence[];
}

/** The fences of `pages` that the check reads. */
function declarationFences(root: string, pages: readonly string[]): DocFence[] {
  return pages.flatMap((p) => docFences(root, p)).filter((f) => f.info === 'ts' && isDeclarationFence(f.body));
}

/** Public names, sorted: those the root exports, and those only the topfish entry does. */
function namesByEntry(root: string): { rootNames: string[]; topfishNames: string[] } {
  const exports = publicExports(root);
  const names = (keep: (entry: string) => boolean): string[] =>
    [...new Set(exports.filter((e) => keep(e.entry)).map((e) => e.name))].sort();
  return { rootNames: names((e) => e !== TOPFISH_ENTRY), topfishNames: names((e) => e === TOPFISH_ENTRY) };
}

/** The module's imports and the comparison types every check uses. */
function preamble(rootNames: string[], topfishNames: string[], root: string): string[] {
  return [
    `import * as E from '@knowvah/dot-engine';`,
    `import type * as T from '@knowvah/dot-engine';`,
    `import type { ${rootNames.join(', ')} } from '@knowvah/dot-engine';`,
    `import type * as ${TOPFISH} from '${TOPFISH_ENTRY}';`,
    `import type { ${topfishNames.join(', ')} } from '${TOPFISH_ENTRY}';`,
    ...Object.entries(INTERNAL_TYPES).map(
      ([name, file]) => `import type { ${name} } from ${JSON.stringify(resolve(root, file))};`,
    ),
    `type Mutual<A, B> = [A] extends [B] ? ([B] extends [A] ? true : false) : false;`,
    `type IsAny<A> = 0 extends 1 & A ? true : false;`,
    `type Keys<A> = [A] extends [object] ? keyof A : never;`,
    `type Arity<A> = [A] extends [(...args: infer P) => unknown] ? P['length'] : never;`,
    `type Diff<A, B> = Extract<Exclude<Keys<A>, Keys<B>> | Exclude<Keys<B>, Keys<A>>, string>;`,
    // Why<A, B> is 'ok' or the reason, which the compiler prints as the
    // parameter type a failing check's label is not assignable to.
    `type Why<A, B> = true extends IsAny<A> | IsAny<B> ? 'one side is any'`
      + ` : Mutual<A, B> extends false ? 'the types are not mutually assignable'`
      + ` : Mutual<Keys<A>, Keys<B>> extends false ? \`member names differ: \${Diff<A, B>}\``
      + ` : Mutual<Arity<A>, Arity<B>> extends false ? 'the parameter counts differ' : 'ok';`,
    `declare function check<A, B>(label: Why<A, B> extends 'ok' ? string : Why<A, B>): void;`,
    `declare function checkKeys<A, B>(label: [Diff<A, B>] extends [never] ? string : \`member names differ: \${Diff<A, B>}\`): void;`,
    `type Sig<F> = F extends (...args: infer P) => infer R ? [P, R] : F;`,
    `type CtorArgs<K> = K extends abstract new (...args: infer P) => unknown ? P : never;`,
  ];
}

/** One virtual module that declares `fences` and checks each name against the source. */
function build(root: string, fences: DocFence[]): Built {
  const lines: string[] = [];
  const owner: Built['owner'] = [];
  const push = (text: string, who: Built['owner'][number] = null): void => {
    for (const l of text.split('\n')) {
      lines.push(l);
      owner.push(who);
    }
  };
  const { rootNames, topfishNames } = namesByEntry(root);
  for (const l of preamble(rootNames, topfishNames, root)) push(l);
  const files = [...new Set(fences.map((f) => f.file))];
  const allChecks: Check[] = [];
  for (const fence of fences) {
    const { decls, checks } = checksFor(fence, files.indexOf(fence.file), new Set(topfishNames));
    // `declare namespace D<line> {` sits on the line before the fence's body,
    // so body line i (0-based) is doc line fence.line + 1 + i.
    let bodyLine = 0;
    for (const l of decls.split('\n')) {
      const opener = l.startsWith('declare namespace');
      push(l, { fence, docLine: opener ? fence.line : fence.line + bodyLine });
      bodyLine = opener ? 1 : bodyLine + 1;
    }
    allChecks.push(...checks);
  }
  for (const c of allChecks) {
    push(`${c.code}(${JSON.stringify(c.label)});`, { fence: c.fence, docLine: c.fence.line, label: c.label });
  }
  return { source: lines.join('\n'), owner, fences };
}

function describeDiag(d: VirtualDiagnostic, who: Built['owner'][number]): string {
  if (!who) return `${d.file}:${d.line} TS${d.code}: ${d.message}`;
  if (who.label) {
    const first = d.message.split('\n')[0] ?? '';
    const reason = /parameter of type '(.*)'\.$/.exec(first)?.[1] ?? first;
    return `${who.label} does not match the source (edit the fence to match src/): ${reason} (TS${d.code})`;
  }
  return `${who.fence.file}:${who.docLine} TS${d.code}: ${d.message}`;
}

const fenceKey = (f: DocFence): string => `${f.file}:${f.line}`;

/** Compiles `built` and sorts its diagnostics by fence; the rest are unowned. */
function diagnose(root: string, built: Built): { byFence: Map<string, string[]>; unowned: string[] } {
  const byFence = new Map(built.fences.map((f) => [fenceKey(f), [] as string[]]));
  const unowned: string[] = [];
  for (const d of compileVirtual(root, { [VIRTUAL]: built.source })) {
    const who = d.file === VIRTUAL ? built.owner[d.line - 1] ?? null : null;
    const msg = describeDiag(d, who);
    if (who) byFence.get(fenceKey(who.fence))?.push(msg);
    else unowned.push(msg);
  }
  return { byFence, unowned };
}

describe('declaration fences of the API guide and the types page match the source', () => {
  const fences = declarationFences(ROOT, PAGES);
  let result = { byFence: new Map<string, string[]>(), unowned: [] as string[] };

  beforeAll(() => {
    result = diagnose(ROOT, build(ROOT, fences));
  }, TIMEOUT_MS);

  it('finds the declaration fences', () => {
    const counts = Object.fromEntries(PAGES.map((p) => [p, fences.filter((f) => f.file === p).length]));
    expect(counts, 'a declaration fence was added, dropped or gained a statement; update CHECKED_FENCES')
      .toEqual(CHECKED_FENCES);
  });

  it('compiles the preamble', () => {
    expect(result.unowned, 'the imports failed: check INTERNAL_TYPES (#407) and the entries').toEqual([]);
  });

  PAGES.forEach((page) => {
    fences.filter((f) => f.file === page).forEach((fence, i) => {
      it(`${page} declaration fence ${i + 1}`, () => {
        expect(result.byFence.get(fenceKey(fence)), fenceKey(fence)).toEqual([]);
      });
    });
  });
});

describe('the signature check fails on drift', () => {
  const at = (line: number, body: string): DocFence => ({ file: 'fixture.md', line, info: 'ts', body, marker: null });

  it('reports each drifted name at its fence, and a body error at its doc line', () => {
    const fences = [
      at(10, 'function parse(src: string): Graph;'),
      at(20, 'function setTextMeasurer(m: TextMeasurer | undefined, extra?: number): void;'),
      at(30, 'interface RenderOptions {}'),
      at(40, 'type Ok = 1;\ntype Broken = NoSuchType;'),
      at(50, 'class GvcContext {\n  register(plugin: RendererPlugin): void;\n}'),
      at(60, 'const encodeBytes: any;'),
    ];
    const { byFence, unowned } = diagnose(ROOT, build(ROOT, fences));
    expect(unowned).toEqual([]);
    const first = (line: number): string => (byFence.get(`fixture.md:${line}`) ?? []).join('\n');
    expect(first(10)).toMatch(/^parse \(fixture\.md:10\) does not match the source/);
    expect(first(20)).toMatch(/^setTextMeasurer \(fixture\.md:20\) does not match/);
    expect(first(30)).toMatch(/^RenderOptions \(fixture\.md:30\) does not match/);
    expect(first(40)).toMatch(/^fixture\.md:42 TS\d+: Cannot find name 'NoSuchType'/);
    expect(first(50)).toMatch(/GvcContext members \(fixture\.md:50\) does not match/);
    expect(first(60)).toMatch(/^encodeBytes \(fixture\.md:60\) does not match the source .*one side is any/);
  }, TIMEOUT_MS);
});

describe('isDeclarationFence', () => {
  it('accepts declarations and rejects statements, imports and initialized consts', () => {
    expect(isDeclarationFence('function f(a: string): void;\ntype X = 1;\nconst Y: number;')).toBe(true);
    expect(isDeclarationFence("import { x } from 'y';\nfunction f(): void;")).toBe(false);
    expect(isDeclarationFence('const m: string[] = [];')).toBe(false);
    expect(isDeclarationFence('f(1);')).toBe(false);
    expect(isDeclarationFence('')).toBe(false);
  });
});
