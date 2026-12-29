// SPDX-License-Identifier: EPL-2.0
import type { DefaultWords } from './words.js';

export const da: DefaultWords = {
  'K * sqrt(number of nodes) / 5':
    'K * sqrt(antal knuder) / 5',
  '1 + (average edge length) * sqrt(number of nodes)':
    '1 + (kanternes gennemsnitlige længde) * sqrt(antal knuder)',
  'forward in a digraph, none in a graph':
    'digraph: forward; graph: none',
  '72 in SVG':
    'SVG: 72',
  '0.0001; 0.0001 * number of nodes in mode KK, 0.01 in mode sgd':
    '0.0001; mode=KK: 0.0001 * antal knuder; mode=sgd: 0.01',
  'lightgrey for nodes and clusters, the edge\'s color for arrows':
    'knuder: lightgrey; clustere: lightgrey; pile: kantens color',
  '1 for fdp and neato, 72 for neato -n':
    'fdp, neato: 1; neato -n: 72',
  'the node\'s name for nodes, empty for the rest':
    'knuder: knudens navn; ellers: tom',
  'the edge\'s fontcolor':
    'kantens fontcolor',
  'the edge\'s fontname':
    'kantens fontname',
  'the edge\'s fontsize':
    'kantens fontsize',
  'b for the graph, t for clusters, c for nodes':
    'graf: b; clustere: t; knuder: c',
  'colon, tab or space':
    'kolon, tabulator eller mellemrum',
  '1 for neato, 0.3 for fdp':
    'neato: 1; fdp: 0.3',
  'no limit':
    'ingen grænse',
  '0 for the graph, 8 points for clusters, 0.11,0.055 inches for nodes':
    'graf: 0; clustere: 8 punkter; knuder: 0.11,0.055 tommer',
  '200 in neato, 30 in mode sgd, 100 * number of nodes in mode KK; 600 in fdp':
    'neato: 200; mode=sgd: 30; mode=KK: 100 * antal knuder; fdp: 600',
  '0 for nodes, portrait for the graph':
    'knuder: 0; graf: portrait',
  '9:prism in fdp, prism0 in sfdp, true in the others':
    'fdp: 9:prism; sfdp: prism0; andre motorer: true',
  '1, or what the shape sets':
    '1, eller det formen angiver',
  '0.5 in dot, 1 in twopi':
    'dot: 0.5; twopi: 1',
  '8 in dot and json output, 20 elsewhere':
    'dot, json: 8; ellers: 20',
  'true in dot, line in the other engines':
    'dot: true; andre motorer: line',
  'the table\'s CELLBORDER, or its BORDER':
    'tabellens CELLBORDER, eller dens BORDER',
  'the table\'s CELLPADDING':
    'tabellens CELLPADDING',
  '0 in fdp':
    'fdp: 0',
  '0 (1 in neato)':
    '0; neato: 1',
};
