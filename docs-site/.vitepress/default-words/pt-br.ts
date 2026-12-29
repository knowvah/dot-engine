// SPDX-License-Identifier: EPL-2.0
import type { DefaultWords } from './words.js';

export const ptBr: DefaultWords = {
  'K * sqrt(number of nodes) / 5':
    'K * sqrt(número de nós) / 5',
  '1 + (average edge length) * sqrt(number of nodes)':
    '1 + (comprimento médio das arestas) * sqrt(número de nós)',
  'forward in a digraph, none in a graph':
    'digraph: forward; graph: none',
  '72 in SVG':
    'SVG: 72',
  '0.0001; 0.0001 * number of nodes in mode KK, 0.01 in mode sgd':
    '0.0001; mode=KK: 0.0001 * número de nós; mode=sgd: 0.01',
  'lightgrey for nodes and clusters, the edge\'s color for arrows':
    'nós: lightgrey; clusters: lightgrey; setas: o color da aresta',
  '1 for fdp and neato, 72 for neato -n':
    'fdp, neato: 1; neato -n: 72',
  'the node\'s name for nodes, empty for the rest':
    'nós: o nome do nó; nos demais: vazio',
  'the edge\'s fontcolor':
    'o fontcolor da aresta',
  'the edge\'s fontname':
    'o fontname da aresta',
  'the edge\'s fontsize':
    'o fontsize da aresta',
  'b for the graph, t for clusters, c for nodes':
    'grafo: b; clusters: t; nós: c',
  'colon, tab or space':
    'dois-pontos, tabulação ou espaço',
  '1 for neato, 0.3 for fdp':
    'neato: 1; fdp: 0.3',
  'no limit':
    'sem limite',
  '0 for the graph, 8 points for clusters, 0.11,0.055 inches for nodes':
    'grafo: 0; clusters: 8 pontos; nós: 0.11,0.055 polegadas',
  '200 in neato, 30 in mode sgd, 100 * number of nodes in mode KK; 600 in fdp':
    'neato: 200; mode=sgd: 30; mode=KK: 100 * número de nós; fdp: 600',
  '0 for nodes, portrait for the graph':
    'nós: 0; grafo: portrait',
  '9:prism in fdp, prism0 in sfdp, true in the others':
    'fdp: 9:prism; sfdp: prism0; outros mecanismos: true',
  '1, or what the shape sets':
    '1, ou o que a forma define',
  '0.5 in dot, 1 in twopi':
    'dot: 0.5; twopi: 1',
  '8 in dot and json output, 20 elsewhere':
    'dot, json: 8; nos demais: 20',
  'true in dot, line in the other engines':
    'dot: true; outros mecanismos: line',
  'the table\'s CELLBORDER, or its BORDER':
    'o CELLBORDER da tabela, ou o seu BORDER',
  'the table\'s CELLPADDING':
    'o CELLPADDING da tabela',
  '0 in fdp':
    'fdp: 0',
  '0 (1 in neato)':
    '0; neato: 1',
};
