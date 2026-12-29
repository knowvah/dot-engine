// SPDX-License-Identifier: EPL-2.0
import type { DefaultWords } from './words.js';

export const sv: DefaultWords = {
  'K * sqrt(number of nodes) / 5':
    'K * sqrt(antal noder) / 5',
  '1 + (average edge length) * sqrt(number of nodes)':
    '1 + (kanternas medellängd) * sqrt(antal noder)',
  'forward in a digraph, none in a graph':
    'digraph: forward; graph: none',
  '72 in SVG':
    'SVG: 72',
  '0.0001; 0.0001 * number of nodes in mode KK, 0.01 in mode sgd':
    '0.0001; mode=KK: 0.0001 * antal noder; mode=sgd: 0.01',
  'lightgrey for nodes and clusters, the edge\'s color for arrows':
    'noder: lightgrey; kluster: lightgrey; pilar: kantens color',
  '1 for fdp and neato, 72 for neato -n':
    'fdp, neato: 1; neato -n: 72',
  'the node\'s name for nodes, empty for the rest':
    'noder: nodens namn; annars: tom',
  'the edge\'s fontcolor':
    'kantens fontcolor',
  'the edge\'s fontname':
    'kantens fontname',
  'the edge\'s fontsize':
    'kantens fontsize',
  'b for the graph, t for clusters, c for nodes':
    'graf: b; kluster: t; noder: c',
  'colon, tab or space':
    'kolon, tabb eller mellanslag',
  '1 for neato, 0.3 for fdp':
    'neato: 1; fdp: 0.3',
  'no limit':
    'ingen gräns',
  '0 for the graph, 8 points for clusters, 0.11,0.055 inches for nodes':
    'graf: 0; kluster: 8 punkter; noder: 0.11,0.055 tum',
  '200 in neato, 30 in mode sgd, 100 * number of nodes in mode KK; 600 in fdp':
    'neato: 200; mode=sgd: 30; mode=KK: 100 * antal noder; fdp: 600',
  '0 for nodes, portrait for the graph':
    'noder: 0; graf: portrait',
  '9:prism in fdp, prism0 in sfdp, true in the others':
    'fdp: 9:prism; sfdp: prism0; andra motorer: true',
  '1, or what the shape sets':
    '1, eller det som formen anger',
  '0.5 in dot, 1 in twopi':
    'dot: 0.5; twopi: 1',
  '8 in dot and json output, 20 elsewhere':
    'dot, json: 8; annars: 20',
  'true in dot, line in the other engines':
    'dot: true; andra motorer: line',
  'the table\'s CELLBORDER, or its BORDER':
    'tabellens CELLBORDER, eller dess BORDER',
  'the table\'s CELLPADDING':
    'tabellens CELLPADDING',
  '0 in fdp':
    'fdp: 0',
  '0 (1 in neato)':
    '0; neato: 1',
};
