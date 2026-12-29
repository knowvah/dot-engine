// SPDX-License-Identifier: EPL-2.0
import type { DefaultWords } from './words.js';

export const ko: DefaultWords = {
  'K * sqrt(number of nodes) / 5':
    'K * sqrt(노드 수) / 5',
  '1 + (average edge length) * sqrt(number of nodes)':
    '1 + (에지의 평균 길이) * sqrt(노드 수)',
  'forward in a digraph, none in a graph':
    'digraph: forward; graph: none',
  '72 in SVG':
    'SVG: 72',
  '0.0001; 0.0001 * number of nodes in mode KK, 0.01 in mode sgd':
    '0.0001; mode=KK: 0.0001 * 노드 수; mode=sgd: 0.01',
  'lightgrey for nodes and clusters, the edge\'s color for arrows':
    '노드: lightgrey; 클러스터: lightgrey; 화살표: 에지의 color',
  '1 for fdp and neato, 72 for neato -n':
    'fdp, neato: 1; neato -n: 72',
  'the node\'s name for nodes, empty for the rest':
    '노드: 노드의 이름; 그 밖: 비어 있음',
  'the edge\'s fontcolor':
    '에지의 fontcolor',
  'the edge\'s fontname':
    '에지의 fontname',
  'the edge\'s fontsize':
    '에지의 fontsize',
  'b for the graph, t for clusters, c for nodes':
    '그래프: b; 클러스터: t; 노드: c',
  'colon, tab or space':
    '콜론, 탭, 공백',
  '1 for neato, 0.3 for fdp':
    'neato: 1; fdp: 0.3',
  'no limit':
    '제한 없음',
  '0 for the graph, 8 points for clusters, 0.11,0.055 inches for nodes':
    '그래프: 0; 클러스터: 8 포인트; 노드: 0.11,0.055 인치',
  '200 in neato, 30 in mode sgd, 100 * number of nodes in mode KK; 600 in fdp':
    'neato: 200; mode=sgd: 30; mode=KK: 100 * 노드 수; fdp: 600',
  '0 for nodes, portrait for the graph':
    '노드: 0; 그래프: portrait',
  '9:prism in fdp, prism0 in sfdp, true in the others':
    'fdp: 9:prism; sfdp: prism0; 다른 엔진: true',
  '1, or what the shape sets':
    '1 또는 모양이 정하는 값',
  '0.5 in dot, 1 in twopi':
    'dot: 0.5; twopi: 1',
  '8 in dot and json output, 20 elsewhere':
    'dot, json: 8; 그 밖: 20',
  'true in dot, line in the other engines':
    'dot: true; 다른 엔진: line',
  'the table\'s CELLBORDER, or its BORDER':
    '표의 CELLBORDER 또는 BORDER',
  'the table\'s CELLPADDING':
    '표의 CELLPADDING',
  '0 in fdp':
    'fdp: 0',
  '0 (1 in neato)':
    '0; neato: 1',
};
