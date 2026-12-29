// SPDX-License-Identifier: EPL-2.0
/**
 * The drawings in the docs that are not live samples: `graphviz` fences, for graphs
 * too large for the editor. Each can be drawn, without a warning.
 */
import { describe, expect, it } from 'vitest';
import { TOPIC_PAGES } from '../helpers/docs-pages.js';
import { drawHere } from '../helpers/docs-render.js';

const FIGURE = /^```graphviz(?: engine=(\w+))?\n([\s\S]*?)^```$/gm;

const FIGURES = [...TOPIC_PAGES].flatMap(([page, md]) =>
  [...md.matchAll(FIGURE)].map(([, engine = 'dot', dot], i) =>
    ({ name: `${page} ${i + 1}`, graph: { dot: dot!, engine, format: 'svg' as const } })));

describe('the static drawings', () => {
  it('are found', () => {
    expect(FIGURES.map(({ name }) => name)).toEqual(
      expect.arrayContaining(['tutorial-dot 1', 'tutorial-neato 1']),
    );
  });

  it.each(FIGURES)('$name can be drawn', ({ graph }) => {
    const { failed, messages, text } = drawHere(graph);
    expect({ failed, messages }).toEqual({ failed: false, messages: '' });
    expect(text).toContain('<g id="edge1" class="edge">');
  });
});
