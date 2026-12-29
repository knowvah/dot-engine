// SPDX-License-Identifier: EPL-2.0
import type { DefaultWords } from './words.js';

export const hu: DefaultWords = {
  'K * sqrt(number of nodes) / 5':
    'K * sqrt(csúcsok száma) / 5',
  '1 + (average edge length) * sqrt(number of nodes)':
    '1 + (átlagos élhossz) * sqrt(csúcsok száma)',
  'forward in a digraph, none in a graph':
    'digraph: forward; graph: none',
  '72 in SVG':
    'SVG: 72',
  '0.0001; 0.0001 * number of nodes in mode KK, 0.01 in mode sgd':
    '0.0001; mode=KK: 0.0001 * csúcsok száma; mode=sgd: 0.01',
  'lightgrey for nodes and clusters, the edge\'s color for arrows':
    'csúcsok: lightgrey; klaszterek: lightgrey; nyilak: az él color értéke',
  '1 for fdp and neato, 72 for neato -n':
    'fdp, neato: 1; neato -n: 72',
  'the node\'s name for nodes, empty for the rest':
    'csúcsok: a csúcs neve; egyébként: üres',
  'the edge\'s fontcolor':
    'az él fontcolor értéke',
  'the edge\'s fontname':
    'az él fontname értéke',
  'the edge\'s fontsize':
    'az él fontsize értéke',
  'b for the graph, t for clusters, c for nodes':
    'gráf: b; klaszterek: t; csúcsok: c',
  'colon, tab or space':
    'kettőspont, tabulátor vagy szóköz',
  '1 for neato, 0.3 for fdp':
    'neato: 1; fdp: 0.3',
  'no limit':
    'nincs korlát',
  '0 for the graph, 8 points for clusters, 0.11,0.055 inches for nodes':
    'gráf: 0; klaszterek: 8 pont; csúcsok: 0.11,0.055 hüvelyk',
  '200 in neato, 30 in mode sgd, 100 * number of nodes in mode KK; 600 in fdp':
    'neato: 200; mode=sgd: 30; mode=KK: 100 * csúcsok száma; fdp: 600',
  '0 for nodes, portrait for the graph':
    'csúcsok: 0; gráf: portrait',
  '9:prism in fdp, prism0 in sfdp, true in the others':
    'fdp: 9:prism; sfdp: prism0; más motorok: true',
  '1, or what the shape sets':
    '1, vagy amit az alakzat megad',
  '0.5 in dot, 1 in twopi':
    'dot: 0.5; twopi: 1',
  '8 in dot and json output, 20 elsewhere':
    'dot, json: 8; egyébként: 20',
  'true in dot, line in the other engines':
    'dot: true; más motorok: line',
  'the table\'s CELLBORDER, or its BORDER':
    'a táblázat CELLBORDER értéke, vagy a BORDER értéke',
  'the table\'s CELLPADDING':
    'a táblázat CELLPADDING értéke',
  '0 in fdp':
    'fdp: 0',
  '0 (1 in neato)':
    '0; neato: 1',
};
