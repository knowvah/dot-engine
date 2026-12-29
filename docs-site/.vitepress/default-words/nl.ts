// SPDX-License-Identifier: EPL-2.0
import type { DefaultWords } from './words.js';

export const nl: DefaultWords = {
  'K * sqrt(number of nodes) / 5':
    'K * sqrt(aantal knopen) / 5',
  '1 + (average edge length) * sqrt(number of nodes)':
    '1 + (gemiddelde lengte van de kanten) * sqrt(aantal knopen)',
  'forward in a digraph, none in a graph':
    'digraph: forward; graph: none',
  '72 in SVG':
    'SVG: 72',
  '0.0001; 0.0001 * number of nodes in mode KK, 0.01 in mode sgd':
    '0.0001; mode=KK: 0.0001 * aantal knopen; mode=sgd: 0.01',
  'lightgrey for nodes and clusters, the edge\'s color for arrows':
    'knopen: lightgrey; clusters: lightgrey; pijlen: de color van de kant',
  '1 for fdp and neato, 72 for neato -n':
    'fdp, neato: 1; neato -n: 72',
  'the node\'s name for nodes, empty for the rest':
    'knopen: de naam van de knoop; anders: leeg',
  'the edge\'s fontcolor':
    'de fontcolor van de kant',
  'the edge\'s fontname':
    'de fontname van de kant',
  'the edge\'s fontsize':
    'de fontsize van de kant',
  'b for the graph, t for clusters, c for nodes':
    'graaf: b; clusters: t; knopen: c',
  'colon, tab or space':
    'dubbele punt, tab of spatie',
  '1 for neato, 0.3 for fdp':
    'neato: 1; fdp: 0.3',
  'no limit':
    'geen limiet',
  '0 for the graph, 8 points for clusters, 0.11,0.055 inches for nodes':
    'graaf: 0; clusters: 8 punten; knopen: 0.11,0.055 inch',
  '200 in neato, 30 in mode sgd, 100 * number of nodes in mode KK; 600 in fdp':
    'neato: 200; mode=sgd: 30; mode=KK: 100 * aantal knopen; fdp: 600',
  '0 for nodes, portrait for the graph':
    'knopen: 0; graaf: portrait',
  '9:prism in fdp, prism0 in sfdp, true in the others':
    'fdp: 9:prism; sfdp: prism0; andere engines: true',
  '1, or what the shape sets':
    '1, of wat de vorm bepaalt',
  '0.5 in dot, 1 in twopi':
    'dot: 0.5; twopi: 1',
  '8 in dot and json output, 20 elsewhere':
    'dot, json: 8; anders: 20',
  'true in dot, line in the other engines':
    'dot: true; andere engines: line',
  'the table\'s CELLBORDER, or its BORDER':
    'de CELLBORDER van de tabel, of de BORDER',
  'the table\'s CELLPADDING':
    'de CELLPADDING van de tabel',
  '0 in fdp':
    'fdp: 0',
  '0 (1 in neato)':
    '0; neato: 1',
};
