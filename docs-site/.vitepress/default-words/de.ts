// SPDX-License-Identifier: EPL-2.0
import type { DefaultWords } from './words.js';

export const de: DefaultWords = {
  'K * sqrt(number of nodes) / 5':
    'K * sqrt(Anzahl der Knoten) / 5',
  '1 + (average edge length) * sqrt(number of nodes)':
    '1 + (mittlere Kantenlänge) * sqrt(Anzahl der Knoten)',
  'forward in a digraph, none in a graph':
    'digraph: forward; graph: none',
  '72 in SVG':
    'SVG: 72',
  '0.0001; 0.0001 * number of nodes in mode KK, 0.01 in mode sgd':
    '0.0001; mode=KK: 0.0001 * Anzahl der Knoten; mode=sgd: 0.01',
  'lightgrey for nodes and clusters, the edge\'s color for arrows':
    'Knoten: lightgrey; Cluster: lightgrey; Pfeile: color der Kante',
  '1 for fdp and neato, 72 for neato -n':
    'fdp, neato: 1; neato -n: 72',
  'the node\'s name for nodes, empty for the rest':
    'Knoten: der Name des Knotens; sonst: leer',
  'the edge\'s fontcolor':
    'fontcolor der Kante',
  'the edge\'s fontname':
    'fontname der Kante',
  'the edge\'s fontsize':
    'fontsize der Kante',
  'b for the graph, t for clusters, c for nodes':
    'Graph: b; Cluster: t; Knoten: c',
  'colon, tab or space':
    'Doppelpunkt, Tabulator oder Leerzeichen',
  '1 for neato, 0.3 for fdp':
    'neato: 1; fdp: 0.3',
  'no limit':
    'keine Grenze',
  '0 for the graph, 8 points for clusters, 0.11,0.055 inches for nodes':
    'Graph: 0; Cluster: 8 Punkt; Knoten: 0.11,0.055 Zoll',
  '200 in neato, 30 in mode sgd, 100 * number of nodes in mode KK; 600 in fdp':
    'neato: 200; mode=sgd: 30; mode=KK: 100 * Anzahl der Knoten; fdp: 600',
  '0 for nodes, portrait for the graph':
    'Knoten: 0; Graph: portrait',
  '9:prism in fdp, prism0 in sfdp, true in the others':
    'fdp: 9:prism; sfdp: prism0; andere Engines: true',
  '1, or what the shape sets':
    '1, oder was die Form vorgibt',
  '0.5 in dot, 1 in twopi':
    'dot: 0.5; twopi: 1',
  '8 in dot and json output, 20 elsewhere':
    'dot, json: 8; sonst: 20',
  'true in dot, line in the other engines':
    'dot: true; andere Engines: line',
  'the table\'s CELLBORDER, or its BORDER':
    'CELLBORDER der Tabelle, oder ihr BORDER',
  'the table\'s CELLPADDING':
    'CELLPADDING der Tabelle',
  '0 in fdp':
    'fdp: 0',
  '0 (1 in neato)':
    '0; neato: 1',
};
