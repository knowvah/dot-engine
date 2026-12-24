// SPDX-License-Identifier: EPL-2.0
// Shared helper for the API-docs checks of #386 (test/docs/api-*.test.ts):
// the fences of a guide page with their line numbers and `ts-check` markers,
// the public exports of the four package entries (from the compiler), and an
// in-memory TypeScript program over virtual files that import the package.
// Everything takes `root`, the repo root.
import ts from 'typescript';
import { readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { closesFence, openFence, type OpenFence } from './docs.js';

/** The package specifiers and the `src/` entry each one maps to. */
export const ENTRIES = {
  '@knowvah/dot-engine': 'src/index.ts',
  '@knowvah/dot-engine/api': 'src/api/index.ts',
  '@knowvah/dot-engine/render': 'src/render/index.ts',
  '@knowvah/dot-engine/topfish': 'src/topfish/index.ts',
} as const;
export type EntrySpecifier = keyof typeof ENTRIES;

/** `<!-- ts-check: prelude <ts> -->` or `<!-- ts-check: skip <reason> -->`. */
export type FenceMarker = { kind: 'prelude'; text: string } | { kind: 'skip'; reason: string };

export interface DocFence {
  /** Repo-relative page path. */
  file: string;
  /** 1-based line of the opening fence. */
  line: number;
  info: string;
  body: string;
  /** The marker on the nearest non-blank line above the fence, or null. */
  marker: FenceMarker | null;
}

const MARKER = /^\s*<!--\s*ts-check:\s*(prelude|skip)\b(.*?)-->\s*$/;

/** Parses a `ts-check` marker line; null when the line is not one. */
export function parseMarker(line: string): FenceMarker | null {
  const m = MARKER.exec(line);
  if (!m) return null;
  const text = (m[2] ?? '').trim();
  return m[1] === 'skip' ? { kind: 'skip', reason: text } : { kind: 'prelude', text };
}

function markerAbove(lines: readonly string[], index: number): FenceMarker | null {
  for (let i = index - 1; i >= 0; i--) {
    const l = lines[i] as string;
    if (l.trim() !== '') return parseMarker(l);
  }
  return null;
}

/** The fences of one page, in order (same scanning rules as translation-lint). */
export function docFences(root: string, relPath: string): DocFence[] {
  const lines = readFileSync(join(root, relPath), 'utf8').split('\n');
  const out: DocFence[] = [];
  let open: (OpenFence & { at: number }) | null = null;
  const close = (o: OpenFence & { at: number }): void => {
    out.push({
      file: relPath,
      line: o.at + 1,
      info: o.info,
      body: o.lines.join('\n'),
      marker: markerAbove(lines, o.at),
    });
  };
  lines.forEach((line, i) => {
    if (open && closesFence(line, open)) {
      close(open);
      open = null;
    } else if (open) {
      open.lines.push(line);
    } else {
      const o = openFence(line);
      open = o ? { ...o, at: i } : null;
    }
  });
  if (open) close(open);
  return out;
}

export interface PublicExport {
  entry: EntrySpecifier;
  name: string;
  kind: 'value' | 'type';
}

const BASE_OPTIONS = {
  strict: true,
  module: 'nodenext',
  moduleResolution: 'nodenext',
  target: 'es2024',
  lib: ['es2024', 'dom', 'dom.iterable'],
  types: ['node'],
  skipLibCheck: true,
  noEmit: true,
  allowImportingTsExtensions: true,
};

function compilerOptions(root: string): ts.CompilerOptions {
  const paths = Object.fromEntries(
    Object.entries(ENTRIES).map(([spec, file]) => [spec, [resolve(root, file)]]),
  );
  const { options, errors } = ts.convertCompilerOptionsFromJson({ ...BASE_OPTIONS, paths }, root);
  if (errors.length > 0) {
    throw new Error(errors.map((e) => ts.flattenDiagnosticMessageText(e.messageText, '\n')).join('\n'));
  }
  return options;
}

/** Every name exported by each entry, values and types, from the type checker. */
// Code review: publicExports ignores entry diagnostics, so an unresolved
// re-export silently shrinks the list. Revisit if an entry starts using
// export * from a path that tsc does not gate.
export function publicExports(root: string): PublicExport[] {
  const files = Object.values(ENTRIES).map((f) => resolve(root, f));
  const program = ts.createProgram(files, compilerOptions(root));
  const checker = program.getTypeChecker();
  const out: PublicExport[] = [];
  for (const [entry, file] of Object.entries(ENTRIES) as [EntrySpecifier, string][]) {
    const sf = program.getSourceFile(resolve(root, file));
    const mod = sf && checker.getSymbolAtLocation(sf);
    if (!mod) throw new Error(`no module symbol for ${file}`);
    for (const sym of checker.getExportsOfModule(mod)) {
      const target = sym.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(sym) : sym;
      const kind = target.flags & ts.SymbolFlags.Value ? 'value' : 'type';
      out.push({ entry, name: sym.name, kind });
    }
  }
  return out;
}

export interface VirtualDiagnostic {
  /** The virtual file's key, or the real file's repo-relative path. */
  file: string;
  /** 1-based line (0 for a diagnostic with no file). */
  line: number;
  code: number;
  message: string;
}

function toDiagnostic(d: ts.Diagnostic, nameOf: (abs: string) => string): VirtualDiagnostic {
  const message = ts.flattenDiagnosticMessageText(d.messageText, '\n');
  if (!d.file || d.start === undefined) return { file: '', line: 0, code: d.code, message };
  const line = d.file.getLineAndCharacterOfPosition(d.start).line + 1;
  return { file: nameOf(d.file.fileName), line, code: d.code, message };
}

/**
 * Type-checks `files` (keys are repo-relative paths, which need not exist) as
 * one program whose `paths` map the package specifiers to the `src/` entries.
 * Returns the options' and the virtual files' diagnostics, all in memory.
 */
export function compileVirtual(root: string, files: Record<string, string>): VirtualDiagnostic[] {
  const options = compilerOptions(root);
  // Code review: type roots resolve against process.cwd(), not root.
  // Revisit if these checks are ever run with a cwd other than the repo
  // root.
  const host = ts.createCompilerHost(options, true);
  const byAbs = new Map(Object.entries(files).map(([k, v]) => [resolve(root, k), { key: k, text: v }]));
  const { getSourceFile, fileExists, readFile } = host;
  host.fileExists = (f) => byAbs.has(resolve(f)) || fileExists.call(host, f);
  host.readFile = (f) => byAbs.get(resolve(f))?.text ?? readFile.call(host, f);
  host.getSourceFile = (f, lang, onError, create) => {
    const v = byAbs.get(resolve(f));
    return v ? ts.createSourceFile(f, v.text, lang, true) : getSourceFile.call(host, f, lang, onError, create);
  };
  const program = ts.createProgram([...byAbs.keys()], options, host);
  const nameOf = (abs: string): string => byAbs.get(resolve(abs))?.key ?? abs.slice(resolve(root).length + 1);
  const diags: ts.Diagnostic[] = [...program.getOptionsDiagnostics(), ...program.getGlobalDiagnostics()];
  for (const abs of byAbs.keys()) {
    const sf = program.getSourceFile(abs);
    if (!sf) throw new Error(`virtual file ${abs} not in the program`);
    diags.push(...program.getSyntacticDiagnostics(sf), ...program.getSemanticDiagnostics(sf));
  }
  return diags.map((d) => toDiagnostic(d, nameOf));
}
