// SPDX-License-Identifier: EPL-2.0
/**
 * Reads from the source which features dot-engine has, to compare with the
 * catalog of the docs. Attributes have no table: each is looked up by name, so
 * the lookups are collected. A name that is put together or kept in a constant
 * is not seen.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';

export const ROOT = fileURLToPath(new URL('../../', import.meta.url));

/** Each name, and the `file:line` where the code has it. */
export type Names = Map<string, string>;

const HTML_ATTRIBUTES = 'src/common/htmltable-attr-warn.ts';
const HTML_ELEMENTS = 'src/common/htmltable-lex.ts';
const STYLES = 'src/gvc/gvrender-set-style.ts';
const GRAMMAR = 'src/parser/dot.pegjs';

const LOOKUP_FUNCTION = /attr|^agx?get/i;
const LOOKUP_METHODS = ['get', 'getRaw', 'has'];
const ATTRIBUTE_STORE = /(?:attrs\w*|Defaults|DefaultsSnapshot)$/;
const ATTRIBUTE_NAME = /^[A-Za-z_]\w*$/;

const parseSource = (file: string, text: string): ts.SourceFile =>
  ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true);

/** Parsing is what takes the time, so each file is parsed once. */
const parsed = new Map<string, ts.SourceFile>();
function readSource(file: string): ts.SourceFile {
  const source = parsed.get(file) ?? parseSource(file, readFileSync(join(ROOT, file), 'utf8'));
  parsed.set(file, source);
  return source;
}

function visit(node: ts.Node, see: (node: ts.Node) => void): void {
  see(node);
  ts.forEachChild(node, (child) => visit(child, see));
}

const place = (node: ts.Node): string => {
  const source = node.getSourceFile();
  return `${source.fileName}:${source.getLineAndCharacterOfPosition(node.getStart()).line + 1}`;
};

/** True for `nodeAttr(…)`, `aggetGraph(…)`, `n.attrs.get(…)` and the like. */
function looksUpAttribute({ expression }: ts.CallExpression): boolean {
  if (ts.isIdentifier(expression)) return LOOKUP_FUNCTION.test(expression.text);
  if (!ts.isPropertyAccessExpression(expression)) return false;
  const store = expression.expression.getText().replace(/[!?()]/g, '');
  return LOOKUP_METHODS.includes(expression.name.text) && ATTRIBUTE_STORE.test(store);
}

/** The texts that an argument can be: `'a'`, or both of `head ? 'a' : 'b'`. */
function textsOf(argument: ts.Expression): ts.StringLiteralLike[] {
  if (ts.isConditionalExpression(argument)) {
    return [...textsOf(argument.whenTrue), ...textsOf(argument.whenFalse)];
  }
  return ts.isStringLiteralLike(argument) ? [argument] : [];
}

/** The attribute names that one file looks up. */
export const lookupsIn = (file: string, text: string): Names => lookupsOf(parseSource(file, text));

function lookupsOf(source: ts.SourceFile): Names {
  const found: Names = new Map();
  visit(source, (node) => {
    if (!ts.isCallExpression(node) || !looksUpAttribute(node)) return;
    for (const name of node.arguments.flatMap(textsOf)) {
      if (ATTRIBUTE_NAME.test(name.text)) found.set(name.text, place(name));
    }
  });
  return found;
}

function sourceFiles(directory: string): string[] {
  return readdirSync(join(ROOT, directory), { withFileTypes: true, recursive: true })
    .filter((item) => item.isFile() && /(?<!\.test|\.d)\.ts$/.test(item.name))
    .map((item) => relative(ROOT, join(item.parentPath, item.name)))
    .sort();
}

export function attributeLookups(): Names {
  return new Map(sourceFiles('src').flatMap((file) =>
    [...lookupsOf(readSource(file))]));
}

/** What a constant or function of this name is; an error when it has gone. */
function declaration(source: ts.SourceFile, name: string): ts.Node {
  let found: ts.Node | undefined;
  visit(source, (node) => {
    const named = ts.isVariableDeclaration(node) || ts.isFunctionDeclaration(node);
    if (named && node.name?.getText() === name) found = node;
  });
  if (!found) {
    throw new Error(`${source.fileName} has no ${name}: update test/helpers/feature-sources.ts`);
  }
  return found;
}

function textsIn(node: ts.Node): Names {
  const found: Names = new Map();
  visit(node, (child) => {
    if (ts.isStringLiteralLike(child)) found.set(child.text, place(child));
  });
  return found;
}

/** The rows of `new Map([[key, value], …])`. */
function rows(node: ts.Node): { key: ts.StringLiteralLike; value: ts.Node }[] {
  const found: { key: ts.StringLiteralLike; value: ts.Node }[] = [];
  visit(node, (child) => {
    if (!ts.isArrayLiteralExpression(child)) return;
    const [key, value] = child.elements;
    if (key && value && ts.isStringLiteralLike(key)) found.push({ key, value });
  });
  return found;
}

/** `TD`, `TD.ALIGN`, …; the attributes of an element are in a table of their own. */
export function htmlNames(): Names {
  const found = textsIn(declaration(readSource(HTML_ELEMENTS), 'KNOWN_TAGS'));
  const source = readSource(HTML_ATTRIBUTES);
  for (const { key: element, value } of rows(declaration(source, 'ELEMENTS'))) {
    const table = /\bitems: (\w+_ITEMS)\b/.exec(value.getText())?.[1];
    if (table === undefined) continue;
    for (const { key } of rows(declaration(source, table))) {
      found.set(`${element.text}.${key.text.toUpperCase()}`, place(key));
    }
  }
  return found;
}

export function styleNames(): Names {
  const source = readSource(STYLES);
  return new Map([
    ...textsIn(declaration(source, 'SUPPORTED_STYLES')),
    ...textsIn(declaration(source, 'checkStyleTokens')),
  ]);
}

/** Every text in the source, whatever it is for. */
export function allTexts(): Names {
  return new Map(sourceFiles('src').flatMap((file) => [...textsIn(readSource(file))]));
}

export function grammarRules(): Names {
  const lines = readFileSync(join(ROOT, GRAMMAR), 'utf8').split('\n');
  const found: Names = new Map();
  lines.forEach((line, i) => {
    const rule = /^([A-Za-z_]\w*)(?:\s+"[^"]*")?\s*(?:=|$)/.exec(line)?.[1];
    if (rule !== undefined) found.set(rule, `${GRAMMAR}:${i + 1}`);
  });
  return found;
}
