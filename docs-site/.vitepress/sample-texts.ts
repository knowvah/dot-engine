// SPDX-License-Identifier: EPL-2.0
/**
 * The words that the drawing of a live sample shows, and their translation.
 * The pages keep the English sample in every language; the words are replaced
 * when a page is built (sample-fence.ts), from `sample-words/<locale>.ts`.
 *
 * A sample shows the names of its nodes and the values of a few attributes.
 * A name that is also a setting of the same sample stays as it is:
 * `diamond [shape=diamond]` shows which word to write.
 */

/** Attributes whose value a reader sees. */
const TEXT_ATTRIBUTES = new Set([
  'label', 'xlabel', 'headlabel', 'taillabel',
  'tooltip', 'edgetooltip', 'labeltooltip', 'headtooltip', 'tailtooltip',
]);

const KEYWORDS = new Set(['graph', 'digraph', 'subgraph', 'node', 'edge', 'strict']);

const BARE_NAME = /^[A-Za-z_\u0080-\uffff][\w\u0080-\uffff]*$/;

const TOKEN =
  /\/\*[\s\S]*?\*\/|\/\/[^\n]*|(?<=^[^\S\n]*)#[^\n]*|"(?:\\[\s\S]|[^"\\])*"|[A-Za-z_\u0080-\uffff][\w\u0080-\uffff]*|-?(?:\.\d+|\d+(?:\.\d*)?)|\s+|[\s\S]/my;

type Role = 'name' | 'graphName' | 'shown' | 'comment' | 'attribute' | 'setting' | 'other';

interface Token {
  text: string;
  role: Role;
}

/** Translates one text, or returns null for a text that it does not know. */
type Translate = (text: string) => string | null;

/** The end of an HTML-like value that starts at `start`. */
function htmlEnd(source: string, start: number): number {
  let depth = 0;
  for (let i = start; i < source.length; i++) {
    if (source.startsWith('<!--', i)) i = source.indexOf('-->', i) + 2;
    else if (source[i] === '<') depth++;
    else if (source[i] === '>' && --depth === 0) return i + 1;
  }
  throw new Error('an HTML-like value in a sample does not end');
}

function split(source: string): string[] {
  const parts: string[] = [];
  for (let at = 0; at < source.length; at += parts.at(-1)!.length) {
    TOKEN.lastIndex = at;
    parts.push(source[at] === '<' ? source.slice(at, htmlEnd(source, at)) : TOKEN.exec(source)![0]);
  }
  return parts;
}

const isComment = (text: string): boolean => /^(\/\/|\/\*|#)/.test(text);
const isBlank = (text: string): boolean => isComment(text) || /^\s/.test(text);
const isValue = (text: string): boolean => /^(["<]|-?[.\d]|[A-Za-z_\u0080-\uffff])/.test(text);

/** The role of a value, from what stands around it. */
function roleOf(before: Token[], next: string | undefined, inList: boolean, text: string): Role {
  const [previous, attribute] = [before.at(-1), before.at(-2)];
  if (next === '=') return 'attribute';
  if (previous?.text === '=') {
    return TEXT_ATTRIBUTES.has(attribute!.text.toLowerCase()) ? 'shown' : 'setting';
  }
  if (previous?.text === '+') return attribute!.role;
  if (/^(di)?graph$/i.test(previous?.text ?? '')) return 'graphName';
  const isName = !inList && previous?.text !== ':' && !/^subgraph$/i.test(previous?.text ?? '');
  return isName && !KEYWORDS.has(text.toLowerCase()) ? 'name' : 'other';
}

function tokens(source: string): Token[] {
  const parts = split(source);
  const solid: Token[] = [];
  let inList = false;
  return parts.map((text, i) => {
    if (isBlank(text)) return { text, role: isComment(text) ? 'comment' : 'other' };
    const next = parts.slice(i + 1).find((part) => !isBlank(part));
    const role = isValue(text) ? roleOf(solid, next, inList, text) : 'other';
    if (text === '[' || text === ']') inList = text === '[';
    const token: Token = { text, role };
    solid.push(token);
    return token;
  });
}

const unquoted = (text: string): string => (text.startsWith('"') ? text.slice(1, -1) : text);

/** What stands between the pieces of a label: tags, HTML comments, line ends, fields of a record. */
const BETWEEN = /(<!--|-->|<[^>]*>|\\[nlr\n]|[|{}])/;

const TITLE = /(\b(?:TITLE|TOOLTIP)=")([^"]*)/gi;

function replaceInner(text: string, replace: Translate): string | null {
  const inner = text.trim();
  const translated = inner === '' ? null : replace(inner);
  return translated === null ? null : text.replace(inner, () => translated);
}

/** The whole text if it is known, otherwise each of its pieces. Spaces around them stay. */
function mapText(text: string, translate: Translate): string {
  return replaceInner(text, translate) ?? text.split(BETWEEN).map((piece, i) => {
    if (i % 2 === 0) return replaceInner(piece, translate) ?? piece;
    return piece.replace(TITLE, (_, start: string, title: string) => start + (translate(title) ?? title));
  }).join('');
}

function mapComment(comment: string, translate: Translate): string {
  return comment.replace(/^(\/\/|\/\*|#)([\s\S]*?)(\*\/)?$/, (_, start: string, text: string, end = '') =>
    start + (replaceInner(text, translate) ?? text) + end);
}

function mapToken({ text, role }: Token, translate: Translate): string {
  if (role === 'comment') return mapComment(text, translate);
  if (text.startsWith('<')) return `<${mapText(text.slice(1, -1), translate)}>`;
  if (text.startsWith('"')) return `"${mapText(unquoted(text), translate)}"`;
  const translated = translate(text) ?? text;
  const bare = translated === text || (BARE_NAME.test(translated) && !KEYWORDS.has(translated.toLowerCase()));
  return bare ? translated : `"${translated}"`;
}

const KEEPS: ReadonlySet<Role> = new Set<Role>(['attribute', 'setting', 'other']);

function mapTexts(source: string, translate: Translate): string {
  const all = tokens(source);
  const textsOf = (role: Role): string[] => all.filter((t) => t.role === role).map((t) => unquoted(t.text));
  const settings = new Set(textsOf('setting'));
  const attributes = new Set(textsOf('attribute'));
  return all.map((token) => (KEEPS.has(token.role) ? token.text : mapToken(token, (text) => {
    const isSetting = settings.has(text) || (token.role === 'name' && attributes.has(text));
    return isSetting ? null : translate(text);
  }))).join('');
}

/** The texts that `known` does not have; those of a label that is not known are its pieces. */
export function unknownTexts(source: string, known: ReadonlySet<string>): string[] {
  const texts = new Set<string>();
  mapTexts(source, (text) => {
    if (known.has(text)) return text;
    if (!BETWEEN.test(text)) texts.add(text);
    return null;
  });
  return [...texts];
}

/** Throws if two texts of a sample become one, because two nodes would, too. */
export function translateSample(source: string, words: Readonly<Record<string, string>>): string {
  const from = new Map<string, string>();
  return mapTexts(source, (text) => {
    if (!Object.hasOwn(words, text)) return null;
    const translated = words[text]!;
    const other = from.get(translated) ?? text;
    if (other !== text) throw new Error(`"${other}" and "${text}" are both "${translated}" in a sample`);
    from.set(translated, text);
    return translated;
  });
}
