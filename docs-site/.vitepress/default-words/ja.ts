// SPDX-License-Identifier: EPL-2.0
import type { DefaultWords } from './words.js';

export const ja: DefaultWords = {
  'K * sqrt(number of nodes) / 5':
    'K * sqrt(ノード数) / 5',
  '1 + (average edge length) * sqrt(number of nodes)':
    '1 + (エッジの平均の長さ) * sqrt(ノード数)',
  'forward in a digraph, none in a graph':
    'digraph: forward; graph: none',
  '72 in SVG':
    'SVG: 72',
  '0.0001; 0.0001 * number of nodes in mode KK, 0.01 in mode sgd':
    '0.0001; mode=KK: 0.0001 * ノード数; mode=sgd: 0.01',
  'lightgrey for nodes and clusters, the edge\'s color for arrows':
    'ノード: lightgrey; クラスター: lightgrey; 矢印: エッジの color',
  '1 for fdp and neato, 72 for neato -n':
    'fdp, neato: 1; neato -n: 72',
  'the node\'s name for nodes, empty for the rest':
    'ノード: ノードの名前; その他: 空',
  'the edge\'s fontcolor':
    'エッジの fontcolor',
  'the edge\'s fontname':
    'エッジの fontname',
  'the edge\'s fontsize':
    'エッジの fontsize',
  'b for the graph, t for clusters, c for nodes':
    'グラフ: b; クラスター: t; ノード: c',
  'colon, tab or space':
    'コロン、タブ、空白',
  '1 for neato, 0.3 for fdp':
    'neato: 1; fdp: 0.3',
  'no limit':
    '制限なし',
  '0 for the graph, 8 points for clusters, 0.11,0.055 inches for nodes':
    'グラフ: 0; クラスター: 8 ポイント; ノード: 0.11,0.055 インチ',
  '200 in neato, 30 in mode sgd, 100 * number of nodes in mode KK; 600 in fdp':
    'neato: 200; mode=sgd: 30; mode=KK: 100 * ノード数; fdp: 600',
  '0 for nodes, portrait for the graph':
    'ノード: 0; グラフ: portrait',
  '9:prism in fdp, prism0 in sfdp, true in the others':
    'fdp: 9:prism; sfdp: prism0; その他のエンジン: true',
  '1, or what the shape sets':
    '1、または形状が決める値',
  '0.5 in dot, 1 in twopi':
    'dot: 0.5; twopi: 1',
  '8 in dot and json output, 20 elsewhere':
    'dot, json: 8; その他: 20',
  'true in dot, line in the other engines':
    'dot: true; その他のエンジン: line',
  'the table\'s CELLBORDER, or its BORDER':
    '表の CELLBORDER、または BORDER',
  'the table\'s CELLPADDING':
    '表の CELLPADDING',
  '0 in fdp':
    'fdp: 0',
  '0 (1 in neato)':
    '0; neato: 1',
};
