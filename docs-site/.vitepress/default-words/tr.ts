// SPDX-License-Identifier: EPL-2.0
import type { DefaultWords } from './words.js';

export const tr: DefaultWords = {
  'K * sqrt(number of nodes) / 5':
    'K * sqrt(düğüm sayısı) / 5',
  '1 + (average edge length) * sqrt(number of nodes)':
    '1 + (ortalama kenar uzunluğu) * sqrt(düğüm sayısı)',
  'forward in a digraph, none in a graph':
    'digraph: forward; graph: none',
  '72 in SVG':
    'SVG: 72',
  '0.0001; 0.0001 * number of nodes in mode KK, 0.01 in mode sgd':
    '0.0001; mode=KK: 0.0001 * düğüm sayısı; mode=sgd: 0.01',
  'lightgrey for nodes and clusters, the edge\'s color for arrows':
    'düğümler: lightgrey; kümeler: lightgrey; oklar: kenarın color değeri',
  '1 for fdp and neato, 72 for neato -n':
    'fdp, neato: 1; neato -n: 72',
  'the node\'s name for nodes, empty for the rest':
    'düğümler: düğümün adı; diğerleri: boş',
  'the edge\'s fontcolor':
    'kenarın fontcolor değeri',
  'the edge\'s fontname':
    'kenarın fontname değeri',
  'the edge\'s fontsize':
    'kenarın fontsize değeri',
  'b for the graph, t for clusters, c for nodes':
    'graf: b; kümeler: t; düğümler: c',
  'colon, tab or space':
    'iki nokta, sekme veya boşluk',
  '1 for neato, 0.3 for fdp':
    'neato: 1; fdp: 0.3',
  'no limit':
    'sınır yok',
  '0 for the graph, 8 points for clusters, 0.11,0.055 inches for nodes':
    'graf: 0; kümeler: 8 punto; düğümler: 0.11,0.055 inç',
  '200 in neato, 30 in mode sgd, 100 * number of nodes in mode KK; 600 in fdp':
    'neato: 200; mode=sgd: 30; mode=KK: 100 * düğüm sayısı; fdp: 600',
  '0 for nodes, portrait for the graph':
    'düğümler: 0; graf: portrait',
  '9:prism in fdp, prism0 in sfdp, true in the others':
    'fdp: 9:prism; sfdp: prism0; diğer motorlar: true',
  '1, or what the shape sets':
    '1 veya şeklin belirlediği değer',
  '0.5 in dot, 1 in twopi':
    'dot: 0.5; twopi: 1',
  '8 in dot and json output, 20 elsewhere':
    'dot, json: 8; diğerleri: 20',
  'true in dot, line in the other engines':
    'dot: true; diğer motorlar: line',
  'the table\'s CELLBORDER, or its BORDER':
    'tablonun CELLBORDER değeri veya BORDER değeri',
  'the table\'s CELLPADDING':
    'tablonun CELLPADDING değeri',
  '0 in fdp':
    'fdp: 0',
  '0 (1 in neato)':
    '0; neato: 1',
};
