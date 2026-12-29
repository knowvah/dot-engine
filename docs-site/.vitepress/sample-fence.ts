// SPDX-License-Identifier: EPL-2.0
/**
 * Live samples in documentation pages: a fenced block whose info string is
 * `dot sample [engine=<name>]` becomes a `<DotSample>` (theme/DotSample.vue),
 * with the text in an editor and its drawing beside it. A plain `dot` block
 * stays highlighted source, and a `graphviz` block is drawn by the rule that was
 * there before. All three show their words in the language of the page.
 *
 * This module is used by `config.ts` in Node and by theme components in the
 * browser, so it imports nothing from either side.
 */

/** Engines the playground offers. */
export const ENGINES = [
  'dot', 'neato', 'fdp', 'sfdp', 'circo', 'twopi', 'osage', 'patchwork',
] as const;

/** Engines a sample may name: also the ones that keep the positions in the text. */
export const SAMPLE_ENGINES: readonly string[] = [...ENGINES, 'nop', 'nop1', 'nop2'];

const DEFAULT_ENGINE = 'dot';
const ENGINE_OPTION = 'engine=';

/** The languages of a fence with a graph in it. */
const GRAPH_LANGUAGES: readonly string[] = ['dot', 'graphviz'];

export interface SampleInfo {
  engine: string;
}

/** The part of a markdown-it token the rule reads. */
interface FenceToken {
  info: string;
  content: string;
}

export type FenceRule = (
  tokens: FenceToken[],
  idx: number,
  options: unknown,
  env: { relativePath?: string },
  self: unknown,
) => string;

/** The part of markdown-it the rule is installed on. */
export interface MarkdownLike {
  renderer: { rules: { fence?: FenceRule } };
}

/**
 * Reads a fence's info string: the sample's engine, or null for a block that
 * is not a sample. Throws on an engine or an option that does not exist, so
 * that a typing error fails the build instead of showing the wrong drawing.
 */
export function parseSampleInfo(info: string): SampleInfo | null {
  const [language, marker, ...options] = info.trim().split(/\s+/);
  if (language !== 'dot' || marker !== 'sample') return null;
  let engine = DEFAULT_ENGINE;
  for (const option of options) {
    if (!option.startsWith(ENGINE_OPTION)) {
      throw new Error(`unknown option "${option}" in a dot sample; use engine=<name>`);
    }
    engine = option.slice(ENGINE_OPTION.length);
  }
  if (!SAMPLE_ENGINES.includes(engine)) {
    throw new Error(
      `unknown engine "${engine}" in a dot sample; use one of ${SAMPLE_ENGINES.join(', ')}`,
    );
  }
  return { engine };
}

/** Whether a fence holds a graph, live or not. */
const isGraph = (info: string): boolean => GRAPH_LANGUAGES.includes(info.trim().split(/\s+/)[0]!);

/** Returns the text of a sample as a page shows it: in the language of the page. */
export type TranslateSample = (source: string, page: string) => string;

/**
 * Installs the sample rule in front of the current fence rule. The text goes
 * percent-encoded into an attribute: the page is compiled as a Vue template,
 * where `{{`, quotes and `</script>` would otherwise mean something.
 */
export function sampleMarkdown(md: MarkdownLike, translate: TranslateSample = (source) => source): void {
  const next = md.renderer.rules.fence;
  md.renderer.rules.fence = (tokens, idx, options, env, self) => {
    const token = tokens[idx] as FenceToken;
    let sample: SampleInfo | null;
    try {
      sample = parseSampleInfo(token.info);
      if (isGraph(token.info)) token.content = translate(token.content, env.relativePath ?? '');
    } catch (cause) {
      throw new Error(`${env.relativePath ?? 'page'}: ${(cause as Error).message}`, { cause });
    }
    if (!sample) return next ? next(tokens, idx, options, env, self) : '';
    const source = encodeURIComponent(token.content.replace(/\n$/, ''));
    return `<DotSample source="${source}" engine="${sample.engine}"></DotSample>\n`;
  };
}

/**
 * Prefixes the ids of an SVG and the references to them. Every drawing numbers
 * its ids from the start (`node1_l_0`), so without this a gradient in the
 * second drawing on a page would use the first drawing's colours.
 */
export function scopeSvgIds(svg: string, prefix: string): string {
  const ids = new Set([...svg.matchAll(/ id="([^"]+)"/g)].map((m) => m[1]));
  return svg.replace(
    /( id="|url\(#|href="#)([^")]+)/g,
    (whole, before: string, id: string) => (ids.has(id) ? `${before}${prefix}${id}` : whole),
  );
}
