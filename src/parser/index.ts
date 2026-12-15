// SPDX-License-Identifier: EPL-2.0
// Code review: file is near the 500-line complexity-hook limit. Revisit
// before adding lines; split by concern first.

/**
 * Public API for the DOT-language parser.
 *
 * @see lib/cgraph/grammar.y
 * @see lib/cgraph/scan.l
 */

import { parse as peggyParse } from './dot.js';
import { isDirectedKind } from '../model/graph.js';
import type { Graph, GraphKind } from '../model/graph.js';
import type { Edge } from '../model/edge.js';
import { isHtmlValue, htmlValueContent } from '../common/html-string.js';
import { buildFromAst } from './builder.js';
import { syntaxErrorMessage } from './scan-token.js';
import type { ParsedGraph } from './ast.js';
import { EDGE_KEY } from './graph-attr-syms.js';
import { warnLexed, type LexedText } from './lex-diagnostics.js';
import type { GvErrorCode, GvExpectation } from '../errors.js';
import { DotEngineError, friendlyMessageFor, invalidArgType } from '../errors.js';
import { agerrorf, flushPending } from '../common/agerr.js';
import { decodeBytes, toWellFormed } from '../common/byte-string.js';

// ── ParseError ────────────────────────────────────────────────────────────────

/**
 * Thrown for syntax errors or edge-direction violations.
 *
 * Implements the structured {@link DotEngineError} / `GvError` contract; `location` is primary.
 * @property type - Always `'syntax'`.
 * @property location - Where the error is in the DOT source.
 * @property expected - What the parser would have accepted there; `SYNTAX_*` codes only, else absent.
 * @property line - Convenience getter for `location.line`.
 * @property column - Convenience getter for `location.column`.
 */
export class ParseError extends DotEngineError {
  readonly type = 'syntax';
  readonly code: GvErrorCode;
  readonly friendlyMessage: string;
  readonly location: {
    /** 1-based line. */ line: number;
    /** 1-based column, in UTF-16 code units. */ column: number;
    /** 0-based offset into the decoded source, in UTF-16 code units, when known. */ offset?: number;
  };
  readonly expected?: GvExpectation[];

  constructor(
    message: string,
    code: GvErrorCode,
    location: { line: number; column: number; offset?: number },
    expected?: GvExpectation[],
    options?: ErrorOptions,
  ) {
    super(message, options);
    this.name = 'ParseError';
    this.code = code;
    this.location = location;
    this.friendlyMessage = friendlyMessageFor(code);
    if (expected !== undefined) this.expected = expected;
  }

  get line(): number {
    return this.location.line;
  }

  get column(): number {
    return this.location.column;
  }
}

// ── Source stripping ──────────────────────────────────────────────────────────
// Blank comments and the *interiors* of quoted / HTML strings so that
// validateEdgeOperators can regex for `--`/`->` without false positives from
// operators that merely appear inside a string or comment. Output is the SAME
// LENGTH as the input (every char maps to a space or itself) so a match offset
// in the stripped text maps 1:1 back to a line/column in the original source.
//
// This is a single left-to-right pass mirroring scan.l's start-conditions: a
// comment introducer (`#`, `//`, `/*`) is only recognized in the INITIAL state,
// never inside a quoted or HTML string; a `"`/`<` only opens a string in the
// initial state, never inside a comment. A previous regex-cascade stripped
// comments before strings, so a `#` inside a `_draw_="...-#000000..."` color
// (or `//` in a URL, `/*` in a label) was mistaken for a comment and blanked
// the string's closing `"` — corrupting quote parity for the rest of the file.
//
// @see lib/cgraph/scan.l — start-conditions: INITIAL, qstring, hstring;
//   comment rules (:122-123 `#`, block/line comments) fire only in INITIAL;
//   qstring rules (:137-142) handle `\"`, `\\`, and `\<newline>` continuation.

export class Stripper {
  static strip(src: string): string {
    const out: string[] = [];
    const n = src.length;
    let i = 0;
    while (i < n) {
      const c = src[i]!;
      if (c === '/' && src[i + 1] === '*') i = Stripper.blankBlock(src, i, out);
      else if ((c === '/' && src[i + 1] === '/') || c === '#') i = Stripper.blankLine(src, i, out);
      else if (c === '"') i = Stripper.blankQuoted(src, i, out);
      else if (c === '<') i = Stripper.blankHtml(src, i, out);
      else { out.push(c); i++; }
    }
    return out.join('');
  }

  /** Blank a C-style block comment (incl. its newlines). @returns next index. */
  private static blankBlock(src: string, i: number, out: string[]): number {
    const n = src.length;
    out.push('  ');
    i += 2;
    while (i < n && !(src[i] === '*' && src[i + 1] === '/')) { out.push(' '); i++; }
    if (i < n) { out.push('  '); i += 2; }
    return i;
  }

  /**
   * Blank a `//` line comment or `#` shell comment to end of line (the newline
   * is preserved). scan.l recognizes `#` as a comment anywhere in the initial
   * state — but never inside a string, which is why this only fires from the
   * top-level dispatch. @returns next index.
   */
  private static blankLine(src: string, i: number, out: string[]): number {
    const n = src.length;
    const width = src[i] === '#' ? 1 : 2;
    out.push(' '.repeat(width));
    i += width;
    while (i < n && src[i] !== '\n') { out.push(' '); i++; }
    return i;
  }

  /**
   * Blank the interior of a quoted string, keeping both quotes. `\<any>` (incl.
   * `\"`, `\\`, and a `\<newline>` continuation) never terminates the string.
   * @see lib/cgraph/scan.l qstring rules (:137-142). @returns next index.
   */
  private static blankQuoted(src: string, i: number, out: string[]): number {
    const n = src.length;
    out.push('"');
    i++;
    while (i < n && src[i] !== '"') {
      if (src[i] === '\\' && i + 1 < n) { out.push('  '); i += 2; }
      else { out.push(' '); i++; }
    }
    if (i < n) { out.push('"'); i++; }
    return i;
  }

  /**
   * Blank the interior of an HTML string `<...>`, keeping the outer brackets and
   * tracking nested `<>` like scan.l's html_nest counter. @returns next index.
   */
  private static blankHtml(src: string, i: number, out: string[]): number {
    const n = src.length;
    out.push('<');
    i++;
    let depth = 1;
    while (i < n && depth > 0) {
      if (src[i] === '<') depth++;
      else if (src[i] === '>') { depth--; if (depth === 0) break; }
      out.push(' ');
      i++;
    }
    if (i < n) { out.push('>'); i++; }
    return i;
  }
}

export function stripCommentsAndStrings(src: string): string {
  return Stripper.strip(src);
}

// ── Edge-operator validation ──────────────────────────────────────────────────

export function offsetToLineCol(
  src: string,
  idx: number,
): { line: number; column: number; offset: number } {
  const before = src.slice(0, idx);
  const lines = before.split('\n');
  return {
    line: lines.length,
    column: (lines[lines.length - 1]?.length ?? 0) + 1,
    offset: idx,
  };
}

export function findEdgeOp(
  src: string,
  pattern: RegExp,
): { line: number; column: number; offset: number } {
  const idx = Stripper.strip(src).search(pattern);
  return idx === -1 ? { line: 1, column: 1, offset: 0 } : offsetToLineCol(src, idx);
}

/** @throws ParseError if the wrong edge operator is found. */
export function validateEdgeOperators(src: string, directed: boolean): void {
  const stripped = Stripper.strip(src);
  if (directed && /--(?!>)/.test(stripped)) {
    const loc = findEdgeOp(src, /--(?!>)/);
    throw new ParseError(
      "undirected edge operator '--' is not allowed in a digraph; use '->'",
      'EDGE_OP_UNDIRECTED_IN_DIRECTED',
      loc,
    );
  }
  if (!directed && /->/.test(stripped)) {
    const loc = findEdgeOp(src, /->/);
    throw new ParseError(
      "directed edge operator '->' is not allowed in an undirected graph; use '--'",
      'EDGE_OP_DIRECTED_IN_UNDIRECTED',
      loc,
    );
  }
}

// ── Peggy error unwrapping ────────────────────────────────────────────────────

export function isPeggyError(err: unknown): err is {
  location: { start: { line: number; column: number; offset: number } };
  expected: GvExpectation[];
  found: string | null;
} {
  if (err === null || typeof err !== 'object') return false;
  const e = err as Record<string, unknown>;
  if (typeof e['location'] !== 'object' || e['location'] === null) return false;
  return 'start' in (e['location'] as object);
}

// ── Public parse ──────────────────────────────────────────────────────────────

/** The types `parse` accepts, as its `ERR_INVALID_ARG_TYPE` message names them. */
const PARSE_SOURCE_TYPES = 'string or Uint8Array';

/**
 * Parse DOT source and return a Graph model.
 *
 * `src` is a string, or the bytes of a DOT file as C reads them (ADR-0005).
 * Bytes are decoded as UTF-8; a byte that is part of no well-formed sequence
 * is kept (as one unpaired low surrogate, U+DC00 + byte) and is laid out and
 * written as that one byte, as graphviz does. Write the output of a render of
 * such a graph with `encodeBytes`. In a string, an unpaired surrogate is read
 * as U+FFFD, which is what `TextEncoder` writes for it.
 *
 * The bytes must be a `Uint8Array` of the caller's own realm (`instanceof`):
 * one made in another realm (an iframe, a `vm` context) is rejected like any
 * other type. Copy it first: `parse(new Uint8Array(other))`.
 *
 * Error locations (`offset`, `line`, `column`) count UTF-16 code units of the
 * decoded string, for byte input too.
 * @throws ParseError `SYNTAX_ERROR`, `SYNTAX_UNEXPECTED_EOF`, `EDGE_OP_*` for
 *   syntax errors or edge-direction violations; `GENERIC_ERROR` when nesting
 *   is too deep
 * @throws TypeError `ERR_INVALID_ARG_TYPE` if `src` is neither a string nor a
 *   Uint8Array
 * @see lib/cgraph/grammar.y:agread
 */
export function parse(src: string | Uint8Array): Graph {
  if (typeof src === 'string') return parseDecoded(toWellFormed(src));
  if (src instanceof Uint8Array) return parseDecoded(decodeBytes(src), 'bytes');
  // Runtime guard for JS callers (the TS signature already forbids this):
  // any other argument must not surface as an opaque internal TypeError.
  throw invalidArgType('dotSource', PARSE_SOURCE_TYPES, src);
}

/** The `ParseError` for a stack overflow, which it keeps as its `cause`. */
function tooDeeplyNested(cause: unknown): ParseError {
  return new ParseError(
    'DOT source is too deeply nested to parse',
    'GENERIC_ERROR',
    { line: 1, column: 1, offset: 0 },
    undefined,
    { cause },
  );
}

/**
 * What V8 and JavaScriptCore (a RangeError) and SpiderMonkey (an InternalError)
 * say when the stack runs out. Any other RangeError is not about nesting.
 */
const STACK_OVERFLOW = /^(Maximum call stack size exceeded|too much recursion)/;

/**
 * Run one stage of a parse. Both the recursive-descent parser and the builder's
 * walk over its tree recurse per nested block, and the builder runs out first;
 * neither may leak a raw stack overflow. C accepts about 2500 levels, then
 * bison's own stack ends.
 * @see lib/cgraph/grammar.y:opensubg (YYMAXDEPTH)
 */
function guardNesting<T>(stage: () => T): T {
  try {
    return stage();
  } catch (err: unknown) {
    throw err instanceof Error && STACK_OVERFLOW.test(err.message) ? tooDeeplyNested(err) : err;
  }
}

/**
 * Report a syntax error at `offset` as C does: first what the scanner and the
 * parser had warned about by then, then `aagerror`'s line.
 * @see lib/cgraph/scan.l:aagerror
 */
// Code review: a throwing agseterrf sink replaces the ParseError, because these messages run
// the sink before the ParseError is thrown, and flushPending runs it in parseDecoded's
// `finally`. Revisit if the sink is supplied by third-party code.
function reportSyntaxError(lexed: LexedText, offset: number): void {
  warnLexed(lexed, offset);
  agerrorf(syntaxErrorMessage(lexed.src, offset));
}

/**
 * Run the grammar over `src`. The end of each attribute statement with a macro
 * name goes into `macroEnds`.
 * @see lib/cgraph/grammar.y:graph_error, aagparse
 */
function parseToAst(src: string, macroEnds: Set<number>, fromBytes: boolean): ParsedGraph {
  try {
    return guardNesting(() => peggyParse(src, { macroEnds }));
  } catch (err: unknown) {
    if (!isPeggyError(err)) throw err;
    const start = err.location.start;
    reportSyntaxError({ src, stripped: Stripper.strip(src), macroEnds, fromBytes }, start.offset);
    const code: GvErrorCode = err.found === null ? 'SYNTAX_UNEXPECTED_EOF' : 'SYNTAX_ERROR';
    throw new ParseError(
      err instanceof Error ? err.message : String(err),
      code,
      { line: start.line, column: start.column, offset: start.offset },
      err.expected,
    );
  }
}

/** {@link validateEdgeOperators}, with the syntax error C reports for a wrong operator. */
function checkEdgeOperators(lexed: LexedText, graphText: string, directed: boolean): void {
  try {
    validateEdgeOperators(graphText, directed);
  } catch (err: unknown) {
    // C's lexer hands the wrong operator to bison as '-': a syntax error there.
    const offset = err instanceof ParseError ? err.location.offset : undefined;
    if (offset !== undefined) reportSyntaxError(lexed, offset);
    throw err;
  }
}

/**
 * Where `parseDecoded`'s text came from: a string (`parse(string)` made it
 * well-formed), `decodeBytes` output, whose messages cut a character as C's
 * byte scanner does, or text the port wrote ({@link parseRendered}).
 */
export type InputOrigin = 'string' | 'bytes' | 'rendered';

/**
 * `parse` for text the port already holds: `src` is used as it is, so an
 * escaped input byte survives. The public `parse` decodes or normalizes first.
 * `origin` says where the text came from ({@link InputOrigin}).
 * Every error is thrown, so no graph is returned, as `graph_error` closes it.
 * @see lib/cgraph/grammar.y:graph_error, aagparse
 */
export function parseDecoded(src: string, origin: InputOrigin = 'string'): Graph {
  const fromBytes = origin === 'bytes';
  const macroEnds = new Set<number>();
  try {
    const ast = parseToAst(src, macroEnds, fromBytes);
    // Only the graph's own text was lexed; what follows its closing brace is
    // never read (grammar.y:endgraph -> scan.l:aglexeof).
    const graphText = src.slice(0, ast.end);
    const lexed = { src, stripped: Stripper.strip(graphText), macroEnds, fromBytes };
    checkEdgeOperators(lexed, graphText, ast.directed);
    warnLexed(lexed, graphText.length);
    // Code review: the layout warning is raised after the whole parse, so a later syntax error
    // suppresses it and it follows the number warnings; C prints in source order. Revisit if
    // stderr order becomes part of the oracle comparison.
    return guardNesting(() => buildFromAst(ast, origin === 'rendered'));
  } finally {
    // Code review: flushPending() ends the nomacros line with a newline at the end of every
    // parse, whereas C leaves it open so a message of the layout or the render joins it. Without
    // it, a parse that no render follows would never show the warning. Revisit if stderr text is
    // compared byte for byte.
    // Code review: it drains the one process-global partial-line slot (agerr.ts), so a partial
    // held by an earlier agerrPartial prints early instead of joining the next message as in C.
    // Revisit if a parse can run while another caller's partial line is open.
    flushPending();
  }
}

/**
 * Parse text the port itself wrote (the xdot behind json and the draw-op API).
 * C does not parse a second time, so the `layout` warning the input already
 * caused is not repeated, a node printed as `%3` keeps that name rather than
 * take the next id, and each edge statement makes one edge of `edges`, in
 * order. The other messages are about text the writer does not produce: a
 * syntax error, or a number that runs into a name.
 */
export function parseRendered(src: string): Graph {
  return parseDecoded(src, 'rendered');
}

// ── Serializer ────────────────────────────────────────────────────────────────

export function dotKeyword(kind: GraphKind): string {
  if (kind === 'directed') return 'digraph';
  if (kind === 'strict-directed') return 'strict digraph';
  if (kind === 'undirected') return 'graph';
  return 'strict graph';
}

export function quoteId(id: string): string {
  const rName = new RegExp('^[A-Za-z_\\x80-\\xFF][A-Za-z_0-9\\x80-\\xFF]*$');
  const rNum  = new RegExp('^-?(\\d+(\\.\\d*)?|\\.\\d+)$');
  if (rName.test(id)) return id;
  if (rNum.test(id)) return id;
  return '"' + id.replace(/[\\]/g, '\\\\').replace(/["]/g, '\\"') + '"';
}

/** A name or value as DOT text: an html string as `<...>`, any other quoted as needed. */
export function dotId(s: string): string {
  return isHtmlValue(s) ? `<${htmlValueContent(s)}>` : quoteId(s);
}

export function attrMapStr(attrs: Map<string, string>): string {
  const parts: string[] = [];
  for (const [k, v] of attrs) parts.push(`${quoteId(k)}=${dotId(v)}`);
  return parts.join(', ');
}

export function serializeHeader(g: Graph): string[] {
  const nameStr = g.name ? ` ${dotId(g.name)}` : '';
  const keyword = g.parent !== null ? 'subgraph' : dotKeyword(g.kind);
  const lines = [`${keyword}${nameStr} {`];
  for (const [k, v] of g.attrs) lines.push(`  ${quoteId(k)}=${dotId(v)};`);
  if (g.nodeDefaults.size > 0) lines.push(`  node [${attrMapStr(g.nodeDefaults)}];`);
  if (g.edgeDefaults.size > 0) lines.push(`  edge [${attrMapStr(g.edgeDefaults)}];`);
  return lines;
}

/** True when a child subgraph also contains the node (it will be written there). */
export function nodeInChildSubgraph(g: Graph, name: string): boolean {
  for (const [, sg] of g.subgraphs) if (sg.nodes.has(name)) return true;
  return false;
}

/** True when a child subgraph also contains the edge (it will be written there). */
export function edgeInChildSubgraph(g: Graph, edge: Edge): boolean {
  for (const [, sg] of g.subgraphs) if (sg.edges.includes(edge)) return true;
  return false;
}

export function serializeNodes(g: Graph): string[] {
  const lines: string[] = [];
  for (const [, node] of g.nodes) {
    if (nodeInChildSubgraph(g, node.name)) continue;
    const q = dotId(node.name);
    if (node.attrs.size > 0) lines.push(`  ${q} [${attrMapStr(node.attrs)}];`);
    else lines.push(`  ${q};`);
  }
  return lines;
}

/**
 * An edge's attributes with its name as `key`, last: `key` in an edge statement
 * names the edge, so an API caller's attribute of that name must not rename it.
 * On an edge without a name that attribute is written as it is, and is the
 * edge's name when the text is read again; C's writer does the same.
 * @see lib/cgraph/write.c:write_edge_name
 */
function serializedEdgeAttrs(edge: Edge): Map<string, string> {
  if (edge.name === '') return edge.attrs;
  const attrs = new Map(edge.attrs);
  attrs.delete(EDGE_KEY);
  return attrs.set(EDGE_KEY, edge.name);
}

export function serializeEdges(g: Graph): string[] {
  const op = isDirectedKind(g.kind) ? '->' : '--';
  const lines: string[] = [];
  for (const edge of g.edges) {
    if (edgeInChildSubgraph(g, edge)) continue;
    const attrs = serializedEdgeAttrs(edge);
    const attr = attrs.size > 0 ? ` [${attrMapStr(attrs)}]` : '';
    lines.push(`  ${dotId(edge.tail.name)} ${op} ${dotId(edge.head.name)}${attr};`);
  }
  return lines;
}

export function serializeSubgraphs(g: Graph): string[] {
  const lines: string[] = [];
  for (const [, sg] of g.subgraphs) {
    for (const line of serialize(sg).split('\n')) lines.push(`  ${line}`);
  }
  return lines;
}

/**
 * Serialize a Graph to DOT syntax for round-trip verification.
 * Node/edge counts and attribute values are preserved. The names of nameless
 * objects are not: `parse` gives `%3` the next id, as C does for any name that
 * starts with `%`. Only `parseRendered` keeps it.
 */
export function serialize(g: Graph): string {
  return [
    ...serializeHeader(g),
    ...serializeNodes(g),
    ...serializeEdges(g),
    ...serializeSubgraphs(g),
    '}',
  ].join('\n');
}
