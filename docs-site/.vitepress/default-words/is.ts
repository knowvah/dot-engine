// SPDX-License-Identifier: EPL-2.0
import type { DefaultWords } from './words.js';

export const is: DefaultWords = {
  'K * sqrt(number of nodes) / 5':
    'K * sqrt(fjöldi hnúta) / 5',
  '1 + (average edge length) * sqrt(number of nodes)':
    '1 + (meðallengd leggja) * sqrt(fjöldi hnúta)',
  'forward in a digraph, none in a graph':
    'digraph: forward; graph: none',
  '72 in SVG':
    'SVG: 72',
  '0.0001; 0.0001 * number of nodes in mode KK, 0.01 in mode sgd':
    '0.0001; mode=KK: 0.0001 * fjöldi hnúta; mode=sgd: 0.01',
  'lightgrey for nodes and clusters, the edge\'s color for arrows':
    'hnútar: lightgrey; klasar: lightgrey; örvar: color leggsins',
  '1 for fdp and neato, 72 for neato -n':
    'fdp, neato: 1; neato -n: 72',
  'the node\'s name for nodes, empty for the rest':
    'hnútar: nafn hnútsins; annars: tómt',
  'the edge\'s fontcolor':
    'fontcolor leggsins',
  'the edge\'s fontname':
    'fontname leggsins',
  'the edge\'s fontsize':
    'fontsize leggsins',
  'b for the graph, t for clusters, c for nodes':
    'graf: b; klasar: t; hnútar: c',
  'colon, tab or space':
    'tvípunktur, dálkmerki eða bil',
  '1 for neato, 0.3 for fdp':
    'neato: 1; fdp: 0.3',
  'no limit':
    'engin mörk',
  '0 for the graph, 8 points for clusters, 0.11,0.055 inches for nodes':
    'graf: 0; klasar: 8 punktar; hnútar: 0.11,0.055 tommur',
  '200 in neato, 30 in mode sgd, 100 * number of nodes in mode KK; 600 in fdp':
    'neato: 200; mode=sgd: 30; mode=KK: 100 * fjöldi hnúta; fdp: 600',
  '0 for nodes, portrait for the graph':
    'hnútar: 0; graf: portrait',
  '9:prism in fdp, prism0 in sfdp, true in the others':
    'fdp: 9:prism; sfdp: prism0; aðrar vélar: true',
  '1, or what the shape sets':
    '1, eða það sem lögunin ákveður',
  '0.5 in dot, 1 in twopi':
    'dot: 0.5; twopi: 1',
  '8 in dot and json output, 20 elsewhere':
    'dot, json: 8; annars: 20',
  'true in dot, line in the other engines':
    'dot: true; aðrar vélar: line',
  'the table\'s CELLBORDER, or its BORDER':
    'CELLBORDER töflunnar, eða BORDER',
  'the table\'s CELLPADDING':
    'CELLPADDING töflunnar',
  '0 in fdp':
    'fdp: 0',
  '0 (1 in neato)':
    '0; neato: 1',
};
