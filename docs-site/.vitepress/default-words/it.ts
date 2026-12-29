// SPDX-License-Identifier: EPL-2.0
import type { DefaultWords } from './words.js';

export const it: DefaultWords = {
  'K * sqrt(number of nodes) / 5':
    'K * sqrt(numero di nodi) / 5',
  '1 + (average edge length) * sqrt(number of nodes)':
    '1 + (lunghezza media degli archi) * sqrt(numero di nodi)',
  'forward in a digraph, none in a graph':
    'digraph: forward; graph: none',
  '72 in SVG':
    'SVG: 72',
  '0.0001; 0.0001 * number of nodes in mode KK, 0.01 in mode sgd':
    '0.0001; mode=KK: 0.0001 * numero di nodi; mode=sgd: 0.01',
  'lightgrey for nodes and clusters, the edge\'s color for arrows':
    'nodi: lightgrey; cluster: lightgrey; frecce: il color dell’arco',
  '1 for fdp and neato, 72 for neato -n':
    'fdp, neato: 1; neato -n: 72',
  'the node\'s name for nodes, empty for the rest':
    'nodi: il nome del nodo; altrimenti: vuoto',
  'the edge\'s fontcolor':
    'il fontcolor dell’arco',
  'the edge\'s fontname':
    'il fontname dell’arco',
  'the edge\'s fontsize':
    'il fontsize dell’arco',
  'b for the graph, t for clusters, c for nodes':
    'grafo: b; cluster: t; nodi: c',
  'colon, tab or space':
    'due punti, tabulazione o spazio',
  '1 for neato, 0.3 for fdp':
    'neato: 1; fdp: 0.3',
  'no limit':
    'nessun limite',
  '0 for the graph, 8 points for clusters, 0.11,0.055 inches for nodes':
    'grafo: 0; cluster: 8 punti; nodi: 0.11,0.055 pollici',
  '200 in neato, 30 in mode sgd, 100 * number of nodes in mode KK; 600 in fdp':
    'neato: 200; mode=sgd: 30; mode=KK: 100 * numero di nodi; fdp: 600',
  '0 for nodes, portrait for the graph':
    'nodi: 0; grafo: portrait',
  '9:prism in fdp, prism0 in sfdp, true in the others':
    'fdp: 9:prism; sfdp: prism0; altri motori: true',
  '1, or what the shape sets':
    '1, o ciò che stabilisce la forma',
  '0.5 in dot, 1 in twopi':
    'dot: 0.5; twopi: 1',
  '8 in dot and json output, 20 elsewhere':
    'dot, json: 8; altrimenti: 20',
  'true in dot, line in the other engines':
    'dot: true; altri motori: line',
  'the table\'s CELLBORDER, or its BORDER':
    'il CELLBORDER della tabella, o il suo BORDER',
  'the table\'s CELLPADDING':
    'il CELLPADDING della tabella',
  '0 in fdp':
    'fdp: 0',
  '0 (1 in neato)':
    '0; neato: 1',
};
