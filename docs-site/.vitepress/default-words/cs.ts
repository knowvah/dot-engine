// SPDX-License-Identifier: EPL-2.0
import type { DefaultWords } from './words.js';

export const cs: DefaultWords = {
  'K * sqrt(number of nodes) / 5':
    'K * sqrt(počet uzlů) / 5',
  '1 + (average edge length) * sqrt(number of nodes)':
    '1 + (průměrná délka hran) * sqrt(počet uzlů)',
  'forward in a digraph, none in a graph':
    'digraph: forward; graph: none',
  '72 in SVG':
    'SVG: 72',
  '0.0001; 0.0001 * number of nodes in mode KK, 0.01 in mode sgd':
    '0.0001; mode=KK: 0.0001 * počet uzlů; mode=sgd: 0.01',
  'lightgrey for nodes and clusters, the edge\'s color for arrows':
    'uzly: lightgrey; clustery: lightgrey; šipky: color hrany',
  '1 for fdp and neato, 72 for neato -n':
    'fdp, neato: 1; neato -n: 72',
  'the node\'s name for nodes, empty for the rest':
    'uzly: název uzlu; jinak: prázdné',
  'the edge\'s fontcolor':
    'fontcolor hrany',
  'the edge\'s fontname':
    'fontname hrany',
  'the edge\'s fontsize':
    'fontsize hrany',
  'b for the graph, t for clusters, c for nodes':
    'graf: b; clustery: t; uzly: c',
  'colon, tab or space':
    'dvojtečka, tabulátor nebo mezera',
  '1 for neato, 0.3 for fdp':
    'neato: 1; fdp: 0.3',
  'no limit':
    'bez omezení',
  '0 for the graph, 8 points for clusters, 0.11,0.055 inches for nodes':
    'graf: 0; clustery: 8 bodů; uzly: 0.11,0.055 palce',
  '200 in neato, 30 in mode sgd, 100 * number of nodes in mode KK; 600 in fdp':
    'neato: 200; mode=sgd: 30; mode=KK: 100 * počet uzlů; fdp: 600',
  '0 for nodes, portrait for the graph':
    'uzly: 0; graf: portrait',
  '9:prism in fdp, prism0 in sfdp, true in the others':
    'fdp: 9:prism; sfdp: prism0; ostatní moduly: true',
  '1, or what the shape sets':
    '1, nebo co určí tvar',
  '0.5 in dot, 1 in twopi':
    'dot: 0.5; twopi: 1',
  '8 in dot and json output, 20 elsewhere':
    'dot, json: 8; jinak: 20',
  'true in dot, line in the other engines':
    'dot: true; ostatní moduly: line',
  'the table\'s CELLBORDER, or its BORDER':
    'CELLBORDER tabulky, nebo její BORDER',
  'the table\'s CELLPADDING':
    'CELLPADDING tabulky',
  '0 in fdp':
    'fdp: 0',
  '0 (1 in neato)':
    '0; neato: 1',
};
