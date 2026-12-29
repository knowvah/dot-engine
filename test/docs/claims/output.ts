// SPDX-License-Identifier: EPL-2.0
/** Claims of the pages on links and output. */
import {
  bug, fails, lacks, onlyHere, same, shows, silent, type Claims,
} from '../../helpers/docs-claims.js';
import { as, by } from '../../helpers/docs-render.js';

const node = (attributes: string): string => `graph { a [${attributes}] }`;
const edge = (attributes: string): string => `digraph { a -> b [${attributes}] }`;
const NOT_WRITTEN = ['png', 'pdf', 'ps', 'canon', 'gv', 'dot_json', 'cmap', 'svgz', 'svg_inline'];
const WITHOUT_EFFECT = [
  'charset=latin1', 'page="1,1"', 'fontpath="/x"', 'truecolor=true', 'showboxes=2',
];
/** Would be broken after 30 characters if that were not ignored. */
const LONG_LINE = `graph { linelength=30; a [tooltip="${'word '.repeat(40)}"] }`;

export const OUTPUT: Claims = {
  links: [
    same('Two names for the same thing.', node('URL=x'), node('href=x')),
    same('If both are there, `href` counts.', node('URL=x href=y'), node('href=y')),
    shows('A link is written to the SVG as it is, also one that starts with `javascript:`.', node('URL="javascript:x()"'), 'javascript:x()'),
    shows('`\\N` is the name of the node, and `\\T` and `\\H` are the two ends of an edge', 'digraph { a [URL="n/\\N"]; a -> b [URL="\\T/\\H"] }', 'n/a"', '"a/b"'),
    shows('A link without a `tooltip` shows the label.', node('URL=x label=text'), 'xlink:title="text"'),
    same('It does nothing without a link.', node('target=_blank'), 'graph { a }'),
    same('Without one, there is nothing to click on.', edge('headURL=x'), edge('')),
    same('What you do not set for a part comes from `URL`', edge('headlabel=h URL=x'), edge('headlabel=h URL=x headURL=x')),
  ],
  svg: [
    shows('For an edge it is `a->b`.', edge(''), '<title>a&#45;&gt;b</title>'),
    shows('instead of `node1`', 'graph { a; b [id=mine] }', 'id="node1"', 'id="mine"'),
    shows('An `id` on the graph also goes in front of all the ids that you do not set', 'graph { id=g; a; b [id=mine] }', 'id="g_node1"', 'id="mine"'),
    shows('They are added to `node`, `edge`, `cluster` or `graph`.', node('class="one two"'), 'class="node one two"'),
    shows('The address of a CSS file', 'graph { stylesheet="a.css"; a }', '<?xml-stylesheet href="a.css"'),
    shows('The ids inside it stay as they are.', 'graph { svgid=mine; a }', 'id="mine"', 'id="node1"'),
  ],
  formats: [
    shows('The graph itself, with the positions and sizes added.', as('dot', 'graph { a }'), 'pos="27,18"', 'width=0.75'),
    lacks('gradients are written as plain colours', as('xdot', 'graph { xdotversion="1.2"; a [style=filled fillcolor="red:blue"] }'), '-[27'),
    shows('`json` has the drawing steps of `xdot`', as('json', 'graph { a }'), '_draw_'),
    lacks('`json0` leaves them out', as('json0', 'graph { a }'), '_draw_'),
    shows('`stop`', as('plain', 'graph { a }'), 'graph 1 0.75 0.5', 'node a 0.375 0.25 0.75 0.5', 'stop'),
    shows('also gives the [ports](./ports) of the edges', as('plain-ext', 'digraph { a:e -> b }'), 'edge a:e b'),
    shows('Other numbers below 60 are ignored.', as('dot', LONG_LINE), 'word '.repeat(15)),
  ],
  'image-maps': [
    shows('`cmapx` follows the shape of a node.', as('cmapx', 'graph G { a [URL=x] }'), 'shape="poly"'),
    onlyHere(shows('`cmapx_np` has only rectangles', as('cmapx-np', 'graph G { a [URL=x] }'), 'shape="rect"')),
    onlyHere(fails('In dot-engine, its name is written with a hyphen: `cmapx-np`.', as('cmapx_np', 'graph G { a [URL=x] }'))),
  ],
  results: [
    shows('The `pos` of an edge can start with `e,x,y`', as('dot', edge('')), 'pos="e,'),
    lacks('the size is not written for edges', as('dot', edge('label=x')), 'lwidth'),
    shows('The centre of a label, and its size.', as('dot', 'graph { label=x; a }'), 'lp=', 'lwidth=', 'lheight='),
    bug(493, lacks('dot-engine does not.', as('dot', node('shape=hexagon vertices=""')), 'vertices="0.375')),
    bug(492, same('Graphviz also uses it for `overlap=voronoi`; dot-engine does not.', ...[4, 20].map((n) => by('neato', `graph { overlap=voronoi; node [samplepoints=${n} width=2]; a -- b -- c -- a }`)))),
  ],
  'not-supported': [
    ...NOT_WRITTEN.map((format) => onlyHere(fails('Asking for one of these is an error.', as(format, 'graph { a }')))),
    onlyHere(same('The attribute has no effect.', 'digraph { a -> b }', ...WITHOUT_EFFECT.map((attribute) => `digraph { ${attribute}; a -> b }`))),
    bug(497, silent('Graphviz no longer has it either, and writes a warning.', 'digraph { aspect=1; a }')),
  ],
};

