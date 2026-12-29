// SPDX-License-Identifier: EPL-2.0
import type { DefaultWords } from './words.js';

export const ru: DefaultWords = {
  'K * sqrt(number of nodes) / 5':
    'K * sqrt(число узлов) / 5',
  '1 + (average edge length) * sqrt(number of nodes)':
    '1 + (средняя длина рёбер) * sqrt(число узлов)',
  'forward in a digraph, none in a graph':
    'digraph: forward; graph: none',
  '72 in SVG':
    'SVG: 72',
  '0.0001; 0.0001 * number of nodes in mode KK, 0.01 in mode sgd':
    '0.0001; mode=KK: 0.0001 * число узлов; mode=sgd: 0.01',
  'lightgrey for nodes and clusters, the edge\'s color for arrows':
    'узлы: lightgrey; кластеры: lightgrey; стрелки: color ребра',
  '1 for fdp and neato, 72 for neato -n':
    'fdp, neato: 1; neato -n: 72',
  'the node\'s name for nodes, empty for the rest':
    'узлы: имя узла; в остальных случаях: пусто',
  'the edge\'s fontcolor':
    'fontcolor ребра',
  'the edge\'s fontname':
    'fontname ребра',
  'the edge\'s fontsize':
    'fontsize ребра',
  'b for the graph, t for clusters, c for nodes':
    'граф: b; кластеры: t; узлы: c',
  'colon, tab or space':
    'двоеточие, табуляция или пробел',
  '1 for neato, 0.3 for fdp':
    'neato: 1; fdp: 0.3',
  'no limit':
    'без ограничения',
  '0 for the graph, 8 points for clusters, 0.11,0.055 inches for nodes':
    'граф: 0; кластеры: 8 пунктов; узлы: 0.11,0.055 дюйма',
  '200 in neato, 30 in mode sgd, 100 * number of nodes in mode KK; 600 in fdp':
    'neato: 200; mode=sgd: 30; mode=KK: 100 * число узлов; fdp: 600',
  '0 for nodes, portrait for the graph':
    'узлы: 0; граф: portrait',
  '9:prism in fdp, prism0 in sfdp, true in the others':
    'fdp: 9:prism; sfdp: prism0; другие механизмы: true',
  '1, or what the shape sets':
    '1 или то, что задаёт форма',
  '0.5 in dot, 1 in twopi':
    'dot: 0.5; twopi: 1',
  '8 in dot and json output, 20 elsewhere':
    'dot, json: 8; в остальных случаях: 20',
  'true in dot, line in the other engines':
    'dot: true; другие механизмы: line',
  'the table\'s CELLBORDER, or its BORDER':
    'CELLBORDER таблицы, или её BORDER',
  'the table\'s CELLPADDING':
    'CELLPADDING таблицы',
  '0 in fdp':
    'fdp: 0',
  '0 (1 in neato)':
    '0; neato: 1',
};
