// SPDX-License-Identifier: EPL-2.0
import type { DefaultWords } from './words.js';

export const fr: DefaultWords = {
  'K * sqrt(number of nodes) / 5':
    'K * sqrt(nombre de nœuds) / 5',
  '1 + (average edge length) * sqrt(number of nodes)':
    '1 + (longueur moyenne des arêtes) * sqrt(nombre de nœuds)',
  'forward in a digraph, none in a graph':
    'digraph : forward ; graph : none',
  '72 in SVG':
    'SVG : 72',
  '0.0001; 0.0001 * number of nodes in mode KK, 0.01 in mode sgd':
    '0.0001 ; mode=KK : 0.0001 * nombre de nœuds ; mode=sgd : 0.01',
  'lightgrey for nodes and clusters, the edge\'s color for arrows':
    'nœuds : lightgrey ; clusters : lightgrey ; flèches : le color de l’arête',
  '1 for fdp and neato, 72 for neato -n':
    'fdp, neato : 1 ; neato -n : 72',
  'the node\'s name for nodes, empty for the rest':
    'nœuds : le nom du nœud ; sinon : vide',
  'the edge\'s fontcolor':
    'le fontcolor de l’arête',
  'the edge\'s fontname':
    'le fontname de l’arête',
  'the edge\'s fontsize':
    'le fontsize de l’arête',
  'b for the graph, t for clusters, c for nodes':
    'graphe : b ; clusters : t ; nœuds : c',
  'colon, tab or space':
    'deux-points, tabulation ou espace',
  '1 for neato, 0.3 for fdp':
    'neato : 1 ; fdp : 0.3',
  'no limit':
    'sans limite',
  '0 for the graph, 8 points for clusters, 0.11,0.055 inches for nodes':
    'graphe : 0 ; clusters : 8 points ; nœuds : 0.11,0.055 pouces',
  '200 in neato, 30 in mode sgd, 100 * number of nodes in mode KK; 600 in fdp':
    'neato : 200 ; mode=sgd : 30 ; mode=KK : 100 * nombre de nœuds ; fdp : 600',
  '0 for nodes, portrait for the graph':
    'nœuds : 0 ; graphe : portrait',
  '9:prism in fdp, prism0 in sfdp, true in the others':
    'fdp : 9:prism ; sfdp : prism0 ; autres moteurs : true',
  '1, or what the shape sets':
    '1, ou ce que fixe la forme',
  '0.5 in dot, 1 in twopi':
    'dot : 0.5 ; twopi : 1',
  '8 in dot and json output, 20 elsewhere':
    'dot, json : 8 ; sinon : 20',
  'true in dot, line in the other engines':
    'dot : true ; autres moteurs : line',
  'the table\'s CELLBORDER, or its BORDER':
    'le CELLBORDER du tableau, ou son BORDER',
  'the table\'s CELLPADDING':
    'le CELLPADDING du tableau',
  '0 in fdp':
    'fdp : 0',
  '0 (1 in neato)':
    '0 ; neato : 1',
};
