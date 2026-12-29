// SPDX-License-Identifier: EPL-2.0
import type { DefaultWords } from './words.js';

export const zhTw: DefaultWords = {
  'K * sqrt(number of nodes) / 5':
    'K * sqrt(節點數) / 5',
  '1 + (average edge length) * sqrt(number of nodes)':
    '1 + (邊的平均長度) * sqrt(節點數)',
  'forward in a digraph, none in a graph':
    'digraph: forward; graph: none',
  '72 in SVG':
    'SVG: 72',
  '0.0001; 0.0001 * number of nodes in mode KK, 0.01 in mode sgd':
    '0.0001; mode=KK: 0.0001 * 節點數; mode=sgd: 0.01',
  'lightgrey for nodes and clusters, the edge\'s color for arrows':
    '節點: lightgrey; 叢集: lightgrey; 箭頭: 邊的 color',
  '1 for fdp and neato, 72 for neato -n':
    'fdp, neato: 1; neato -n: 72',
  'the node\'s name for nodes, empty for the rest':
    '節點: 節點的名稱; 其他: 空',
  'the edge\'s fontcolor':
    '邊的 fontcolor',
  'the edge\'s fontname':
    '邊的 fontname',
  'the edge\'s fontsize':
    '邊的 fontsize',
  'b for the graph, t for clusters, c for nodes':
    '圖: b; 叢集: t; 節點: c',
  'colon, tab or space':
    '冒號、定位字元或空格',
  '1 for neato, 0.3 for fdp':
    'neato: 1; fdp: 0.3',
  'no limit':
    '無限制',
  '0 for the graph, 8 points for clusters, 0.11,0.055 inches for nodes':
    '圖: 0; 叢集: 8 點; 節點: 0.11,0.055 英吋',
  '200 in neato, 30 in mode sgd, 100 * number of nodes in mode KK; 600 in fdp':
    'neato: 200; mode=sgd: 30; mode=KK: 100 * 節點數; fdp: 600',
  '0 for nodes, portrait for the graph':
    '節點: 0; 圖: portrait',
  '9:prism in fdp, prism0 in sfdp, true in the others':
    'fdp: 9:prism; sfdp: prism0; 其他引擎: true',
  '1, or what the shape sets':
    '1，或由形狀決定',
  '0.5 in dot, 1 in twopi':
    'dot: 0.5; twopi: 1',
  '8 in dot and json output, 20 elsewhere':
    'dot, json: 8; 其他: 20',
  'true in dot, line in the other engines':
    'dot: true; 其他引擎: line',
  'the table\'s CELLBORDER, or its BORDER':
    '表格的 CELLBORDER，或 BORDER',
  'the table\'s CELLPADDING':
    '表格的 CELLPADDING',
  '0 in fdp':
    'fdp: 0',
  '0 (1 in neato)':
    '0; neato: 1',
};
