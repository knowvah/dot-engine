// SPDX-License-Identifier: EPL-2.0

/**
 * Entry-point smoke test (T9 / ADR-2).
 *
 * Guards the three package entries — root `dot-engine`, `@knowvah/dot-engine/api`,
 * and `@knowvah/dot-engine/render` — by importing each barrel and asserting a
 * representative symbol resolves. This is the guard for the sole rollback
 * risk: the `package.json` "exports" map and the root re-exports must not
 * break the existing root import.
 */

import { describe, it, expect } from 'vitest';

// Root entry (existing public surface must remain intact).
import {
  renderSvg,
  tryRenderSvg,
  parse,
  RenderError,
  // New discoverable root re-exports (ADR-2).
  createGraph,
  getLayout,
  addEdge,
  render,
  getDrawOps,
} from './index.js';

// Whole entries, for the export lists and the subpaths.
import * as rootEntry from './index.js';
import * as apiEntry from './api/index.js';
import * as renderEntry from './render/index.js';

/**
 * Every value each entry exports. Removing a name is a breaking change; a new export
 * is added here on purpose.
 */
const API_EXPORTS = ['addEdge', 'createGraph', 'getLayout', 'readGraph'];
const RENDER_EXPORTS = ['DEFAULT_DRAW_ENGINE', 'getDrawOps', 'render', 'renderAsync'];
const ROOT_EXPORTS = [
  ...API_EXPORTS, ...RENDER_EXPORTS,
  'CanvasTextMeasurer', 'DotEngineError', 'EstimateTextMeasurer', 'GvcContext', 'InternalError',
  'LutTextMeasurer', 'ParseError', 'RenderError', 'agseterrf', 'encodeBytes', 'getTextMeasurer',
  'isGvError', 'parse', 'renderSvg', 'renderSvgAsync', 'renderSvgInto', 'renderWithContext',
  'setImageResolver', 'setImageSizer', 'setMathRenderer', 'setTextMeasurer', 'tryRenderSvg',
  // The enums a renderer compares `job.obj` against (#426).
  'EmitState', 'FillType', 'LabelType', 'MapShape', 'ObjType', 'PenType',
];

/** The enums of lib/gvc/gvcjob.h: each name's number is its place in the list. */
const GVCJOB_ENUMS = {
  PenType: ['None', 'Dashed', 'Dotted', 'Solid'],
  FillType: ['None', 'Solid', 'Linear', 'Radial'],
  ObjType: ['RootGraph', 'Cluster', 'Node', 'Edge'],
  EmitState: [
    'GDraw', 'CDraw', 'TDraw', 'HDraw', 'GLabel', 'CLabel', 'TLabel', 'HLabel', 'NDraw', 'EDraw', 'NLabel', 'ELabel',
  ],
  MapShape: ['Rectangle', 'Circle', 'Polygon'],
  LabelType: ['Plain', 'Html'],
};

describe('export lists', () => {
  it.each([
    ['root', rootEntry, ROOT_EXPORTS],
    ['/api', apiEntry, API_EXPORTS],
    ['/render', renderEntry, RENDER_EXPORTS],
  ])('%s exports exactly the listed names', (_entry, module, names) => {
    expect(Object.keys(module).sort()).toEqual([...names].sort());
  });

  it.each(Object.entries(GVCJOB_ENUMS))('%s has the members and numbers of gvcjob.h', (name, members) => {
    const actual = (rootEntry as unknown as Record<string, Record<string, unknown>>)[name]!;
    const byName = Object.entries(actual).filter(([key]) => !/^\d+$/.test(key));
    expect(byName).toEqual(members.map((member, i) => [member, i]));
  });

  it('readGraph is the same function from the root and from /api', () => {
    expect(rootEntry.readGraph).toBe(apiEntry.readGraph);
    expect(apiEntry.readGraph(parse('digraph { a -> b }')).nodeCount).toBe(2);
  });
});

describe('root entry (dot-engine)', () => {
  it('keeps the existing public render surface', () => {
    expect(typeof renderSvg).toBe('function');
    expect(typeof tryRenderSvg).toBe('function');
    expect(typeof parse).toBe('function');
    expect(typeof RenderError).toBe('function');
  });

  it('renderSvg still produces SVG (non-breaking)', () => {
    const svg = renderSvg('digraph { a -> b }', 'dot');
    expect(svg.startsWith('<?xml')).toBe(true);
    expect(svg).toContain('<svg');
  });

  it('re-exports the api + render surfaces for discoverability', () => {
    expect(typeof createGraph).toBe('function');
    expect(typeof getLayout).toBe('function');
    expect(typeof addEdge).toBe('function');
    expect(typeof render).toBe('function');
    expect(typeof getDrawOps).toBe('function');
  });

  it('root `render` is the public render(g, format, opts), not the device render', () => {
    // The public render takes (graph, format) — render a parsed graph to dot.
    const g = parse('digraph { a -> b }');
    const out = render(g, 'dot');
    expect(out).toContain('a');
    expect(out).toContain('->');
  });
});

describe('@knowvah/dot-engine/api entry', () => {
  it('resolves the builder + geometry + edge-ops symbols', () => {
    expect(typeof apiEntry.createGraph).toBe('function');
    expect(typeof apiEntry.getLayout).toBe('function');
    expect(typeof apiEntry.addEdge).toBe('function');
  });
});

describe('@knowvah/dot-engine/render entry', () => {
  it('resolves the render + draw-ops symbols', () => {
    expect(typeof renderEntry.render).toBe('function');
    expect(typeof renderEntry.getDrawOps).toBe('function');
  });
});
