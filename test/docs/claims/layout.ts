// SPDX-License-Identifier: EPL-2.0
/** Claims of the pages on layout in dot, colours, lines and layers. */
import {
  bug, differ, higher, lacks, same, sharedBug, shows, silent, warns, wider, type Claims,
} from '../../helpers/docs-claims.js';
import { by } from '../../helpers/docs-render.js';

const node = (attributes: string): string => `graph { a [${attributes}] }`;
const graph = (attributes: string): string => `digraph { ${attributes}; a -> b; a -> c; c -> d }`;
const PLAIN = 'digraph { a -> b; a -> c; c -> d }';
const cluster = (attributes: string): string => `graph { subgraph cluster_a { ${attributes}; a } }`;
/** Two nodes in the order a, b; then an edge that would have b first. */
const FLAT = 'digraph { x -> a; x -> b; {rank=same; b -> a [style=invis]} }';
const LAYERS = 'layers="one:two:three"; bgcolor=transparent;';

export const LAYOUT: Claims = {
  direction: [
    same('In a cluster it does nothing.', cluster('rankdir=LR'), 'graph { subgraph cluster_a { a } }'),
    same('Any other value counts as `TB`, without a warning.', graph('rankdir=lr'), graph('rankdir=TB'), PLAIN),
    silent('without a warning', graph('rankdir=lr')),
    wider('With `LR` and `RL`', graph('rankdir=TB'), graph('rankdir=LR')),
  ],
  ranks: [
    same('On a node it does nothing.', 'digraph { a -> b [minlen=2]; a -> c [rank=max] }', 'digraph { a -> b [minlen=2]; a -> c }'),
    same('`{ … }` is enough', 'digraph { a -> b; {rank=same; a; c} }', 'digraph { a -> b; subgraph s {rank=same; a; c} }'),
    higher('the edge is drawn but does not decide on the ranks', 'digraph { a -> b; b -> c [constraint=false] }', 'digraph { a -> b; b -> c }'),
    differ('With `newrank=true`, it finds the ranks for the whole graph at once', ...['', 'newrank=true;'].map((n) => `digraph { ${n} subgraph cluster_x { a -> b } subgraph cluster_y { c } {rank=same; b; c} }`)),
  ],
  'node-order': [
    sharedBug(507, shows('They do not turn around an order that dot has already found.', FLAT, '<title>a</title>\n<ellipse fill="none" stroke="black" cx="27"')),
    sharedBug(507, same('it cannot turn around an order that dot has already found', ...['', 'ordering=out;'].map((o) => `digraph { ${o} c; b; a -> b; a -> c }`))),
  ],
  spacing: [
    same('All of these are in inches.', graph('nodesep=.25; ranksep=.5'), PLAIN),
    same('dot takes only the first number of a list', graph('ranksep="1:3"'), graph('ranksep=1')),
    wider('the first is for the left and right', graph('pad=".2,.2"'), graph('pad="1,.2"')),
    same('neato, fdp and sfdp have no spaces to set.', by('neato', graph('nodesep=3; ranksep=3')), by('neato', PLAIN)),
  ],
  'drawing-size': [
    same('A smaller drawing stays as it is, unless there is a `!` at the end.', graph('size="9,9"'), PLAIN),
    higher('Then it grows', graph('size="9,9"'), graph('size="9,9!"')),
    same('One number counts for both.', graph('size=1'), graph('size="1,1"')),
    bug(486, same('In dot, dot-engine does not do it yet; Graphviz does.', graph('size="9,9"; ratio=expand'), graph('size="9,9"'))),
    same('Two names for one thing', graph('dpi=144'), graph('resolution=144')),
    same('If you set both, `dpi` counts.', graph('dpi=144; resolution=36'), graph('dpi=144')),
    same('for drawings larger than `size`', graph('size="9,9"; ratio=compress'), graph('size="9,9"')),
  ],
  rotation: [
    same('Any other number is ignored.', graph('rotate=45'), PLAIN),
    same('The same as `rotate=90`.', graph('landscape=true'), graph('rotate=90'), graph('orientation=landscape')),
  ],
  colors: [
    warns('dot-engine uses black and writes a warning', node('color=nocolor'), 'nocolor is not a known color'),
    shows('uses black', node('color=nocolor'), 'stroke="#000000"'),
    same('If there is no `fillcolor`, a filled shape takes it as well.', node('style=filled color=red'), node('style=filled color=red fillcolor=red')),
    bug(499, same('only the first of a list counts', node('color="red:blue"'), node('color=red'))),
    same('The short form `#f80` works too.', node('color="#f80"'), node('color="#ff8800"')),
    bug(488, same('On the background of the whole graph, the opacity is lost.', 'graph { bgcolor="#ff000080"; a }', 'graph { bgcolor="#ff0000"; a }')),
    same('with spaces or commas between them', node('color="0.5 1 1"'), node('color="0.5,1,1"')),
    same('`none` means the same', cluster('bgcolor=none'), cluster('bgcolor=transparent')),
    silent('Small and large letters are the same', node('color=REd')),
    differ('Five names are in both, but with another colour', node('color="/svg/green"'), node('color="/x11/green"')),
    shows('these five are written into the SVG by name', node('color=green'), 'stroke="green"'),
  ],
  'color-schemes': [
    same('on the graph, it does not count for the nodes and edges', 'graph { colorscheme=reds5; a }', 'graph { a }'),
    same('`/reds5/2` takes one colour from another scheme', node('color="/reds5/2"'), node('colorscheme=reds5 color=2')),
    shows('Names such as `red` still work beside the numbers.', node('colorscheme=reds5 color=red'), 'stroke="red"'),
    warns('gives black and a warning', node('colorscheme=reds5 color=9'), 'is not a known color'),
  ],
  fills: [
    same('A shape is filled only if you ask for it', node('fillcolor=red'), 'graph { a }'),
    shows('and if there is no `color` either, light grey', node('style=filled'), 'fill="lightgrey"'),
    same('It cannot take back a `filled` in the same list.', node('style="filled,unfilled"'), node('style=filled')),
    same('For a cluster with `style=filled`, `fillcolor` counts instead.', cluster('style=filled; fillcolor=red; bgcolor=blue'), cluster('style=filled; fillcolor=red')),
    warns('A third colour is ignored, with a warning.', node('style=filled fillcolor="red:blue:green"'), 'More than 2 colors specified for a gradient'),
    same('It fills the shape by itself', node('style=radial fillcolor="red:blue"'), node('style="radial,filled" fillcolor="red:blue"')),
    warns('Other shapes are not filled, and there is a warning.', node('style=striped fillcolor="red:blue"'), 'striped'),
  ],
  'line-styles': [
    same('is bold, but not filled', 'graph { node [style=filled]; a [style=bold] }', node('style=bold')),
    same('a style counts for its clusters, not for nodes and edges', 'graph { style=bold; a }', 'graph { a }'),
    warns('For a word that it does not know, there is a warning.', node('style=wavy'), 'unsupported style wavy'),
    same('The same as `penwidth=2`.', node('style=bold'), node('penwidth=2')),
    same('It wins over `bold` and `setlinewidth`.', node('style=bold penwidth=4'), node('penwidth=4')),
    same('as part of the style', node('style="setlinewidth(3)"'), node('penwidth=3')),
    higher('An invisible edge still counts for the [ranks]', 'digraph { a; b }', 'digraph { a -> b [style=invis] }'),
    shows('with `invisible` the arrowhead stays', 'digraph { a -> b [style=invisible] }', '<polygon fill="black"'),
    shows('only the box disappears; its nodes stay', cluster('style=invis'), '<title>a</title>'),
  ],
  layers: [
    same('Without this list on the graph, `layer` does nothing.', node('layer=one'), 'graph { a }'),
    shows('with the class `layer`', `graph { ${LAYERS} a [layer=one] }`, 'class="layer"'),
    same('a name, or its number in the list, starting with 1', `graph { ${LAYERS} a [layer=two]; b }`, `graph { ${LAYERS} a [layer=2]; b }`),
    same('a range, as in `one:three`', `graph { ${LAYERS} a [layer="one:three"] }`, `graph { ${LAYERS} a [layer=all] }`, `graph { ${LAYERS} a }`),
    bug(505, same('does not work in dot-engine yet', `graph { ${LAYERS} node [layer=one]; a }`, `graph { ${LAYERS} a }`)),
    lacks('The others are not in the SVG at all.', `graph { ${LAYERS} layerselect=one; a [layer=one]; b [layer=two] }`, '<title>b</title>'),
    differ('What comes later covers it.', graph('outputorder=nodesfirst'), graph('outputorder=edgesfirst')),
  ],
  background: [
    warns('nothing is drawn, and there is a warning', 'graph { _background="E 1 2"; a }', '_background'),
    lacks('Text, the command `T`, is not drawn.', 'graph { _background="c 3 -red F 14 5 -Times T 9 9 0 20 4 -word"; a }', 'word'),
    same('The drawing does not grow for the shapes.', 'graph { a }', 'graph { _background=""; a }'),
  ],
};
