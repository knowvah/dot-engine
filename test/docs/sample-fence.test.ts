// SPDX-License-Identifier: EPL-2.0
import { describe, expect, it } from 'vitest';
import {
  parseSampleInfo,
  SAMPLE_ENGINES,
  sampleMarkdown,
  scopeSvgIds,
  type FenceRule,
  type MarkdownLike,
  type TranslateSample,
} from '../../docs-site/.vitepress/sample-fence.js';
import { renderSvg } from '../../src/index.js';

const PAGE = 'docs/colors.md';
const DELEGATED = '<pre>highlighted</pre>';

/** Renders one fence through the rule, as markdown-it calls it. */
function renderFence(info: string, content: string, translate?: TranslateSample): string {
  const delegate: FenceRule = (tokens, idx) => DELEGATED + tokens[idx]!.content;
  const md: MarkdownLike = { renderer: { rules: { fence: delegate } } };
  sampleMarkdown(md, translate);
  return md.renderer.rules.fence!([{ info, content }], 0, {}, { relativePath: PAGE }, {});
}

/** The DOT text the component receives. */
function sourceOf(html: string): string {
  return decodeURIComponent(/ source="([^"]*)"/.exec(html)![1]!);
}

describe('parseSampleInfo', () => {
  it('reads the engine', () => {
    expect(parseSampleInfo('dot sample engine=circo')).toEqual({ engine: 'circo' });
  });

  it('uses dot without an engine', () => {
    expect(parseSampleInfo('dot sample')).toEqual({ engine: 'dot' });
    expect(parseSampleInfo('  dot   sample ')).toEqual({ engine: 'dot' });
  });

  it.each(['dot', '', 'ts', 'graphviz', 'dot samples', 'ts sample', 'dot {1,3}'])(
    'returns null for "%s"',
    (info) => {
      expect(parseSampleInfo(info)).toBeNull();
    },
  );

  it('rejects an unknown engine and names it', () => {
    expect(() => parseSampleInfo('dot sample engine=bogus')).toThrow(
      'unknown engine "bogus"',
    );
  });

  it('rejects an option it does not know', () => {
    expect(() => parseSampleInfo('dot sample height=3')).toThrow(
      'unknown option "height=3"',
    );
  });

  it('accepts only engines the library can run', () => {
    for (const engine of SAMPLE_ENGINES) {
      expect(renderSvg('graph { a [pos="0,0"] }', engine)).toContain('<title>a</title>');
    }
  });
});

describe('sampleMarkdown', () => {
  it('leaves other fences to the next rule', () => {
    expect(renderFence('dot', 'graph {}')).toBe(`${DELEGATED}graph {}`);
    expect(renderFence('graphviz', 'graph {}')).toBe(`${DELEGATED}graph {}`);
  });

  it('gives a graph the words of the page, drawn, live or as source', () => {
    const translate: TranslateSample = (source, page) => source.replace('apple', page);
    for (const info of ['dot', 'graphviz engine=neato', 'dot sample']) {
      expect(decodeURIComponent(renderFence(info, 'graph { apple }\n', translate))).toContain(`graph { ${PAGE} }`);
    }
    expect(renderFence('ts', 'const apple = 1;', translate)).toBe(`${DELEGATED}const apple = 1;`);
  });

  it('emits the component with its engine', () => {
    expect(renderFence('dot sample engine=neato', 'graph { a }\n')).toMatch(
      /^<DotSample source="[^"]*" engine="neato"><\/DotSample>\n$/,
    );
  });

  it('carries the text exactly, without the final newline', () => {
    const body =
      'digraph {\n  a [label=<<b>x</b> & "y">]\n  b [label="</script> {{ z }} \'q\' 100% é"]\n}';
    const html = renderFence('dot sample', `${body}\n`);
    expect(sourceOf(html)).toBe(body);
    expect(html).not.toContain('</script>');
    expect(html).not.toContain('{{');
  });

  it('fails the build on an unknown engine and names the page', () => {
    expect(() => renderFence('dot sample engine=bogus', 'graph {}')).toThrow(
      `${PAGE}: unknown engine "bogus"`,
    );
  });
});

describe('scopeSvgIds', () => {
  it('prefixes ids and the references to them', () => {
    const svg =
      '<g id="node1"><linearGradient id="node1_l_0"/>' +
      '<path fill="url(#node1_l_0)"/><use xlink:href="#node1"/></g>';
    expect(scopeSvgIds(svg, 's1-')).toBe(
      '<g id="s1-node1"><linearGradient id="s1-node1_l_0"/>' +
        '<path fill="url(#s1-node1_l_0)"/><use xlink:href="#s1-node1"/></g>',
    );
  });

  it('leaves links to other places and text alone', () => {
    const svg =
      '<a xlink:href="#section"><text>id=&quot;x&quot; url(#x)</text></a>' +
      '<a xlink:href="https://example.com/#node1"/>';
    expect(scopeSvgIds(svg, 's1-')).toBe(svg);
  });

  it('keeps a rendered gradient pointing at its own definition', () => {
    const svg = scopeSvgIds(
      renderSvg('graph { a [style=filled fillcolor="red:blue"] }', 'dot'),
      's2-',
    );
    const id = /<linearGradient id="([^"]+)"/.exec(svg)![1]!;
    expect(id).toBe('s2-node1_l_0');
    expect(svg).toContain(`fill="url(#${id})"`);
  });
});
