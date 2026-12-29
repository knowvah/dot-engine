// SPDX-License-Identifier: EPL-2.0
import type { DefaultWords } from './words.js';

export const es: DefaultWords = {
  'K * sqrt(number of nodes) / 5':
    'K * sqrt(número de nodos) / 5',
  '1 + (average edge length) * sqrt(number of nodes)':
    '1 + (longitud media de las aristas) * sqrt(número de nodos)',
  'forward in a digraph, none in a graph':
    'digraph: forward; graph: none',
  '72 in SVG':
    'SVG: 72',
  '0.0001; 0.0001 * number of nodes in mode KK, 0.01 in mode sgd':
    '0.0001; mode=KK: 0.0001 * número de nodos; mode=sgd: 0.01',
  'lightgrey for nodes and clusters, the edge\'s color for arrows':
    'nodos: lightgrey; clusters: lightgrey; flechas: el color de la arista',
  '1 for fdp and neato, 72 for neato -n':
    'fdp, neato: 1; neato -n: 72',
  'the node\'s name for nodes, empty for the rest':
    'nodos: el nombre del nodo; los demás: vacío',
  'the edge\'s fontcolor':
    'el fontcolor de la arista',
  'the edge\'s fontname':
    'el fontname de la arista',
  'the edge\'s fontsize':
    'el fontsize de la arista',
  'b for the graph, t for clusters, c for nodes':
    'grafo: b; clusters: t; nodos: c',
  'colon, tab or space':
    'dos puntos, tabulador o espacio',
  '1 for neato, 0.3 for fdp':
    'neato: 1; fdp: 0.3',
  'no limit':
    'sin límite',
  '0 for the graph, 8 points for clusters, 0.11,0.055 inches for nodes':
    'grafo: 0; clusters: 8 puntos; nodos: 0.11,0.055 pulgadas',
  '200 in neato, 30 in mode sgd, 100 * number of nodes in mode KK; 600 in fdp':
    'neato: 200; mode=sgd: 30; mode=KK: 100 * número de nodos; fdp: 600',
  '0 for nodes, portrait for the graph':
    'nodos: 0; grafo: portrait',
  '9:prism in fdp, prism0 in sfdp, true in the others':
    'fdp: 9:prism; sfdp: prism0; otros motores: true',
  '1, or what the shape sets':
    '1, o lo que indique la forma',
  '0.5 in dot, 1 in twopi':
    'dot: 0.5; twopi: 1',
  '8 in dot and json output, 20 elsewhere':
    'dot, json: 8; los demás: 20',
  'true in dot, line in the other engines':
    'dot: true; otros motores: line',
  'the table\'s CELLBORDER, or its BORDER':
    'el CELLBORDER de la tabla, o bien su BORDER',
  'the table\'s CELLPADDING':
    'el CELLPADDING de la tabla',
  '0 in fdp':
    'fdp: 0',
  '0 (1 in neato)':
    '0; neato: 1',
};
