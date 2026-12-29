// SPDX-License-Identifier: EPL-2.0
import type { DefaultWords } from './words.js';

export const pl: DefaultWords = {
  'K * sqrt(number of nodes) / 5':
    'K * sqrt(liczba węzłów) / 5',
  '1 + (average edge length) * sqrt(number of nodes)':
    '1 + (średnia długość krawędzi) * sqrt(liczba węzłów)',
  'forward in a digraph, none in a graph':
    'digraph: forward; graph: none',
  '72 in SVG':
    'SVG: 72',
  '0.0001; 0.0001 * number of nodes in mode KK, 0.01 in mode sgd':
    '0.0001; mode=KK: 0.0001 * liczba węzłów; mode=sgd: 0.01',
  'lightgrey for nodes and clusters, the edge\'s color for arrows':
    'węzły: lightgrey; klastry: lightgrey; strzałki: color krawędzi',
  '1 for fdp and neato, 72 for neato -n':
    'fdp, neato: 1; neato -n: 72',
  'the node\'s name for nodes, empty for the rest':
    'węzły: nazwa węzła; poza tym: puste',
  'the edge\'s fontcolor':
    'fontcolor krawędzi',
  'the edge\'s fontname':
    'fontname krawędzi',
  'the edge\'s fontsize':
    'fontsize krawędzi',
  'b for the graph, t for clusters, c for nodes':
    'graf: b; klastry: t; węzły: c',
  'colon, tab or space':
    'dwukropek, tabulator lub spacja',
  '1 for neato, 0.3 for fdp':
    'neato: 1; fdp: 0.3',
  'no limit':
    'bez ograniczeń',
  '0 for the graph, 8 points for clusters, 0.11,0.055 inches for nodes':
    'graf: 0; klastry: 8 pkt; węzły: 0.11,0.055 cala',
  '200 in neato, 30 in mode sgd, 100 * number of nodes in mode KK; 600 in fdp':
    'neato: 200; mode=sgd: 30; mode=KK: 100 * liczba węzłów; fdp: 600',
  '0 for nodes, portrait for the graph':
    'węzły: 0; graf: portrait',
  '9:prism in fdp, prism0 in sfdp, true in the others':
    'fdp: 9:prism; sfdp: prism0; inne silniki: true',
  '1, or what the shape sets':
    '1 albo wartość wynikająca z kształtu',
  '0.5 in dot, 1 in twopi':
    'dot: 0.5; twopi: 1',
  '8 in dot and json output, 20 elsewhere':
    'dot, json: 8; poza tym: 20',
  'true in dot, line in the other engines':
    'dot: true; inne silniki: line',
  'the table\'s CELLBORDER, or its BORDER':
    'CELLBORDER tabeli, albo jej BORDER',
  'the table\'s CELLPADDING':
    'CELLPADDING tabeli',
  '0 in fdp':
    'fdp: 0',
  '0 (1 in neato)':
    '0; neato: 1',
};
