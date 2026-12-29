// SPDX-License-Identifier: EPL-2.0
/**
 * The defaults and minimums in the catalog that are said in English words. Each
 * is translated in `<locale>.ts`. A test finds one of the catalog that is not in
 * the list; the typecheck finds a missing translation.
 *
 * The translations put the engine or the place first, `dot: 0.5; twopi: 1`: that
 * needs no case endings on names of engines. The space after the colon is a
 * no-break space, so that a value stays with its engine.
 */
export const DEFAULT_TEXTS = [
  'K * sqrt(number of nodes) / 5',
  '1 + (average edge length) * sqrt(number of nodes)',
  'forward in a digraph, none in a graph',
  '72 in SVG',
  '0.0001; 0.0001 * number of nodes in mode KK, 0.01 in mode sgd',
  'lightgrey for nodes and clusters, the edge\'s color for arrows',
  '1 for fdp and neato, 72 for neato -n',
  'the node\'s name for nodes, empty for the rest',
  'the edge\'s fontcolor',
  'the edge\'s fontname',
  'the edge\'s fontsize',
  'b for the graph, t for clusters, c for nodes',
  'colon, tab or space',
  '1 for neato, 0.3 for fdp',
  'no limit',
  '0 for the graph, 8 points for clusters, 0.11,0.055 inches for nodes',
  '200 in neato, 30 in mode sgd, 100 * number of nodes in mode KK; 600 in fdp',
  '0 for nodes, portrait for the graph',
  '9:prism in fdp, prism0 in sfdp, true in the others',
  '1, or what the shape sets',
  '0.5 in dot, 1 in twopi',
  '8 in dot and json output, 20 elsewhere',
  'true in dot, line in the other engines',
  'the table\'s CELLBORDER, or its BORDER',
  'the table\'s CELLPADDING',
  '0 in fdp',
  '0 (1 in neato)',
] as const;

export type DefaultWords = Readonly<Record<(typeof DEFAULT_TEXTS)[number], string>>;
