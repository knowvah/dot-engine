// SPDX-License-Identifier: EPL-2.0
import type { DefaultWords } from './words.js';

export const fi: DefaultWords = {
  'K * sqrt(number of nodes) / 5':
    'K * sqrt(solmujen määrä) / 5',
  '1 + (average edge length) * sqrt(number of nodes)':
    '1 + (kaarten keskipituus) * sqrt(solmujen määrä)',
  'forward in a digraph, none in a graph':
    'digraph: forward; graph: none',
  '72 in SVG':
    'SVG: 72',
  '0.0001; 0.0001 * number of nodes in mode KK, 0.01 in mode sgd':
    '0.0001; mode=KK: 0.0001 * solmujen määrä; mode=sgd: 0.01',
  'lightgrey for nodes and clusters, the edge\'s color for arrows':
    'solmut: lightgrey; klusterit: lightgrey; nuolet: kaaren color',
  '1 for fdp and neato, 72 for neato -n':
    'fdp, neato: 1; neato -n: 72',
  'the node\'s name for nodes, empty for the rest':
    'solmut: solmun nimi; muuten: tyhjä',
  'the edge\'s fontcolor':
    'kaaren fontcolor',
  'the edge\'s fontname':
    'kaaren fontname',
  'the edge\'s fontsize':
    'kaaren fontsize',
  'b for the graph, t for clusters, c for nodes':
    'graafi: b; klusterit: t; solmut: c',
  'colon, tab or space':
    'kaksoispiste, sarkain tai välilyönti',
  '1 for neato, 0.3 for fdp':
    'neato: 1; fdp: 0.3',
  'no limit':
    'ei rajaa',
  '0 for the graph, 8 points for clusters, 0.11,0.055 inches for nodes':
    'graafi: 0; klusterit: 8 pistettä; solmut: 0.11,0.055 tuumaa',
  '200 in neato, 30 in mode sgd, 100 * number of nodes in mode KK; 600 in fdp':
    'neato: 200; mode=sgd: 30; mode=KK: 100 * solmujen määrä; fdp: 600',
  '0 for nodes, portrait for the graph':
    'solmut: 0; graafi: portrait',
  '9:prism in fdp, prism0 in sfdp, true in the others':
    'fdp: 9:prism; sfdp: prism0; muut moottorit: true',
  '1, or what the shape sets':
    '1 tai muodon määräämä arvo',
  '0.5 in dot, 1 in twopi':
    'dot: 0.5; twopi: 1',
  '8 in dot and json output, 20 elsewhere':
    'dot, json: 8; muuten: 20',
  'true in dot, line in the other engines':
    'dot: true; muut moottorit: line',
  'the table\'s CELLBORDER, or its BORDER':
    'taulukon CELLBORDER, tai sen BORDER',
  'the table\'s CELLPADDING':
    'taulukon CELLPADDING',
  '0 in fdp':
    'fdp: 0',
  '0 (1 in neato)':
    '0; neato: 1',
};
