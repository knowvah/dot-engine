// SPDX-License-Identifier: EPL-2.0
/**
 * Claims: sentences from the docs, each with graphs that show that it is true.
 * The files in `test/docs/claims/` are lists of them, by page.
 */
import type { Draw, Drawn, Graph } from './docs-render.js';

interface Test {
  graphs: readonly Graph[];
  /** Says what is wrong with the drawings, or null. */
  problem: (drawn: readonly Drawn[]) => string | null;
}

export interface Claim extends Test {
  /** Text from the page, without its line breaks. */
  says: string;
  /** The issue of a bug in dot-engine: Graphviz does something else. */
  issue?: number;
  /** Graphviz has the same bug, so the claim is true there too. */
  inGraphvizToo?: boolean;
  /** Not a bug, but only true of dot-engine: not tested on Graphviz. */
  onlyHere?: boolean;
}

export type Claims = Readonly<Record<string, readonly Claim[]>>;

const claim = (says: string, graphs: readonly Graph[], problem: Test['problem']): Claim =>
  ({ says, graphs, problem });

const failure = (drawn: readonly Drawn[]): string | null =>
  drawn.find(({ failed }) => failed) ? `it cannot be drawn: ${drawn.find((d) => d.failed)!.messages}` : null;

/** All graphs give the same drawing. */
export const same = (says: string, ...graphs: Graph[]): Claim => claim(says, graphs, (drawn) =>
  failure(drawn) ?? (new Set(drawn.map(({ text }) => text)).size === 1 ? null : 'the drawings differ'));

/** Each graph gives another drawing. */
export const differ = (says: string, ...graphs: Graph[]): Claim => claim(says, graphs, (drawn) =>
  failure(drawn)
    ?? (new Set(drawn.map(({ text }) => text)).size === drawn.length ? null : 'two drawings are the same'));

/** The output has each of the texts. */
export const shows = (says: string, graph: Graph, ...texts: string[]): Claim =>
  claim(says, [graph], ([drawn]) => {
    const missing = texts.filter((text) => !drawn!.text.includes(text));
    return failure([drawn!]) ?? (missing.length === 0 ? null : `the output lacks ${missing.join(' and ')}`);
  });

/** The output has none of the texts. */
export const lacks = (says: string, graph: Graph, ...texts: string[]): Claim =>
  claim(says, [graph], ([drawn]) => {
    const found = texts.filter((text) => drawn!.text.includes(text));
    return failure([drawn!]) ?? (found.length === 0 ? null : `the output has ${found.join(' and ')}`);
  });

/** There is a warning or an error with this text, and a drawing all the same. */
export const warns = (says: string, graph: Graph, message: string): Claim =>
  claim(says, [graph], ([drawn]) => failure([drawn!])
    ?? (drawn!.messages.includes(message) ? null : `the messages are "${drawn!.messages}"`));

/** There is a drawing, and no warning. */
export const silent = (says: string, graph: Graph): Claim =>
  claim(says, [graph], ([drawn]) => failure([drawn!])
    ?? (drawn!.messages === '' ? null : `there is a message: ${drawn!.messages}`));

/** There is an error, and no drawing. */
export const fails = (says: string, graph: Graph): Claim =>
  claim(says, [graph], ([drawn]) => (drawn!.failed ? null : 'it is drawn'));

/** Width and height of an SVG. */
export function sizeOf({ text }: Drawn): [number, number] {
  const size = /<svg width="([\d.]+)pt" height="([\d.]+)pt"/.exec(text);
  return [Number(size?.[1]), Number(size?.[2])];
}

const compareSizes = (axis: 0 | 1, name: string) => (says: string, small: Graph, large: Graph): Claim =>
  claim(says, [small, large], (drawn) => {
    const [first, second] = drawn.map((d) => sizeOf(d)[axis]);
    return failure(drawn) ?? (first! < second! ? null : `the ${name}s are ${first} and ${second}`);
  });
/** The second drawing is wider than the first. */
export const wider = compareSizes(0, 'width');
/** The second drawing is higher than the first. */
export const higher = compareSizes(1, 'height');

/** The claim describes a bug: it is not true of Graphviz, nor when the bug is fixed. */
export const bug = (issue: number, about: Claim): Claim => ({ ...about, issue });
/** The claim describes a bug that dot-engine shares with Graphviz. */
export const sharedBug = (issue: number, about: Claim): Claim =>
  ({ ...about, issue, inGraphvizToo: true });
/** The claim is about something that dot-engine does on purpose in its own way. */
export const onlyHere = (about: Claim): Claim => ({ ...about, onlyHere: true });

/** Why a claim is not true, or null. */
export const check = ({ graphs, problem }: Claim, draw: Draw): string | null =>
  problem(graphs.map((graph) => draw(graph)));

const flat = (text: string): string => text.replace(/\s+/g, ' ');

/** True when the page still says it. */
export const isOnPage = ({ says }: Claim, md: string): boolean => flat(md).includes(flat(says));

/** What to do about a claim that is not true any more. */
export function claimMessage(page: string, { says, issue }: Claim, why: string): string {
  return [
    `docs-site/docs/${page}.md says: "${says}"`,
    issue === undefined
      ? `That is not true any more: ${why}.`
      : `That was so because of #${issue}, which seems to be fixed: ${why}.`,
    'If the change in the code was not meant, it is a bug. If it was, correct',
    '  - the sentence, and what else the page says about it',
    `  - its claim in test/docs/claims/`,
    `  - ${issue === undefined ? 'the entry in the catalog, if it says so too' : 'status and statusNote in the catalog'}`,
  ].join('\n');
}
