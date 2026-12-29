// SPDX-License-Identifier: EPL-2.0
import type { DefaultWords } from './words.js';

export const et: DefaultWords = {
  'K * sqrt(number of nodes) / 5':
    'K * sqrt(sõlmede arv) / 5',
  '1 + (average edge length) * sqrt(number of nodes)':
    '1 + (servade keskmine pikkus) * sqrt(sõlmede arv)',
  'forward in a digraph, none in a graph':
    'digraph: forward; graph: none',
  '72 in SVG':
    'SVG: 72',
  '0.0001; 0.0001 * number of nodes in mode KK, 0.01 in mode sgd':
    '0.0001; mode=KK: 0.0001 * sõlmede arv; mode=sgd: 0.01',
  'lightgrey for nodes and clusters, the edge\'s color for arrows':
    'sõlmed: lightgrey; klastrid: lightgrey; nooled: serva color',
  '1 for fdp and neato, 72 for neato -n':
    'fdp, neato: 1; neato -n: 72',
  'the node\'s name for nodes, empty for the rest':
    'sõlmed: sõlme nimi; muidu: tühi',
  'the edge\'s fontcolor':
    'serva fontcolor',
  'the edge\'s fontname':
    'serva fontname',
  'the edge\'s fontsize':
    'serva fontsize',
  'b for the graph, t for clusters, c for nodes':
    'graaf: b; klastrid: t; sõlmed: c',
  'colon, tab or space':
    'koolon, tabeldusmärk või tühik',
  '1 for neato, 0.3 for fdp':
    'neato: 1; fdp: 0.3',
  'no limit':
    'piirangut pole',
  '0 for the graph, 8 points for clusters, 0.11,0.055 inches for nodes':
    'graaf: 0; klastrid: 8 punkti; sõlmed: 0.11,0.055 tolli',
  '200 in neato, 30 in mode sgd, 100 * number of nodes in mode KK; 600 in fdp':
    'neato: 200; mode=sgd: 30; mode=KK: 100 * sõlmede arv; fdp: 600',
  '0 for nodes, portrait for the graph':
    'sõlmed: 0; graaf: portrait',
  '9:prism in fdp, prism0 in sfdp, true in the others':
    'fdp: 9:prism; sfdp: prism0; muud mootorid: true',
  '1, or what the shape sets':
    '1 või see, mille määrab kuju',
  '0.5 in dot, 1 in twopi':
    'dot: 0.5; twopi: 1',
  '8 in dot and json output, 20 elsewhere':
    'dot, json: 8; muidu: 20',
  'true in dot, line in the other engines':
    'dot: true; muud mootorid: line',
  'the table\'s CELLBORDER, or its BORDER':
    'tabeli CELLBORDER, või selle BORDER',
  'the table\'s CELLPADDING':
    'tabeli CELLPADDING',
  '0 in fdp':
    'fdp: 0',
  '0 (1 in neato)':
    '0; neato: 1',
};
