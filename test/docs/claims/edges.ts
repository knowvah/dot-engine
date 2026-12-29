// SPDX-License-Identifier: EPL-2.0
/** Claims of the pages on edges. */
import {
  bug, differ, higher, lacks, same, shows, silent, warns, type Claims,
} from '../../helpers/docs-claims.js';
import { by } from '../../helpers/docs-render.js';

const edge = (attributes: string): string => `digraph { a -> b [${attributes}] }`;
const TWO_CLUSTERS = 'subgraph cluster_x { a } subgraph cluster_y { b }';

export const EDGES: Claims = {
  arrows: [
    lacks('An undirected `graph` has no arrows until you set `dir`.', 'graph { a -- b }', '<polygon fill="black"'),
    same('`arrowtail` shows only with `dir=both` or `dir=back`', edge('arrowtail=dot'), edge('')),
    bug(484, same('dot-engine draws the normal arrow', edge('arrowhead=bogus'), edge('arrowhead=normal'))),
    same('older names for `onormal` and `oinv`', edge('arrowhead=empty'), edge('arrowhead=onormal')),
    same('older names for `onormal` and `oinv`', edge('arrowhead=invempty'), edge('arrowhead=oinv')),
    same('`open` is an older name for `vee`', edge('arrowhead=open'), edge('arrowhead=vee')),
    bug(485, same('Within a [sequence](#multiple), `none` is a short piece of plain line.', edge('arrowhead=onone'), edge('arrowhead=none'))),
    same('For every shape except `dot`.', edge('arrowhead=ldot'), edge('arrowhead=dot')),
    bug(504, same('but dot-engine ignores it', edge('arrowhead=half'), edge('arrowhead=normal'))),
    same('`e` is the same as `o`, and `half` the same as `l`', edge('arrowhead=ediamond'), edge('arrowhead=odiamond')),
    same('`halfopen`', edge('arrowhead=halfopen'), edge('arrowhead=lvee')),
    differ('They also grow with a thick line.', edge('penwidth=1'), edge('penwidth=6')),
  ],
  ports: [
    same('`c` is the centre', 'digraph { a:c -> b }', edge('tailport=c')),
    warns('If there is no such port, there is a warning, and the edge goes to the node.', 'digraph { a:nowhere -> b }', 'node a, port nowhere unrecognized'),
    shows('edges do not go to ports and sides', 'digraph { splines=ortho; a -> b [tailport=e] }', 'd="M40.5,-90C'),
    same('`headport` wins over the side after the name', 'digraph { a -> b:e [headport=w] }', 'digraph { a -> b:w }'),
    same('It does nothing at an end where you chose a side.', 'digraph { a -> b:n [headclip=false] }', 'digraph { a -> b:n }'),
  ],
  'edge-labels': [
    higher('dot makes room for `label`', edge(''), edge('label=x')),
    same('It makes none for the labels at the ends', 'digraph { a -> b [headlabel=""] }', edge('')),
    bug(327, lacks('a label of another edge may be cut off', 'digraph { a -> b [headlabel=h]; b -> c [labelangle=30, headlabel=q]; c -> a }', 'height="196pt"')),
    same('The `label` in the middle keeps the one from', edge('label=x labelfontname=Courier labelfontsize=30'), edge('label=x')),
    same('and not for HTML-like labels', edge('label=<x> labelaligned=true'), edge('label=<x>')),
  ],
  routing: [
    same('Curves that go around the nodes', 'digraph { splines=true; a -> b -> c; a -> c }', 'digraph { splines=spline; a -> b -> c; a -> c }', 'digraph { a -> b -> c; a -> c }'),
    same('One straight line, also through nodes', 'digraph { splines=line; a -> b -> c; a -> c }', 'digraph { splines=false; a -> b -> c; a -> c }'),
    bug(496, lacks('One straight line, also through nodes', 'digraph { splines=line; a -> b -> c -> a }', 'M54,-36.09C54,-60.25 54,-103.36 54,-132.32')),
    lacks('No edges are drawn', 'digraph { splines=none; a -> b }', 'class="edge"'),
    same('dot starts with `true`, the other engines with `line`', by('neato', 'graph { a -- b -- c -- a }'), by('neato', 'graph { splines=line; a -- b -- c -- a }')),
    bug(495, differ('In twopi, the edges of a cycle may be curves where Graphviz draws straight lines.', by('twopi', 'digraph { splines=compound; a -> b; b -> c; c -> a }'), by('twopi', 'digraph { splines=polyline; a -> b; b -> c; c -> a }'))),
    warns('For a value that it does not know, there is a warning, and nothing changes.', 'digraph { splines=wavy; a -> b }', 'Unknown "splines" value: "wavy"'),
    same('It works only with `splines=ortho`.', 'digraph { edge [radius=9]; a -> b }', 'digraph { a -> b }'),
  ],
  'parallel-edges': [
    same('it is the same edge, and you change it', 'digraph { a -> b [key=k]; a -> b [key=k color=red] }', 'digraph { a -> b [key=k color=red] }'),
    shows('Without a `key` it would be a second one.', 'digraph { a -> b; a -> b [color=red] }', 'id="edge2"'),
    same('In a `strict` graph it cannot make a second edge.', 'strict digraph { a -> b [key=k]; a -> b [key=m] }', 'strict digraph { a -> b }'),
    lacks('two edges between the same nodes become one', 'digraph { concentrate=true; a -> b; a -> b }', 'id="edge2"'),
    shows('The arrow has the first colour.', edge('color="red:blue"'), '<polygon fill="red" stroke="red"'),
  ],
  'edge-length': [
    higher('The least number of ranks between the two nodes.', edge('minlen=1'), edge('minlen=2')),
    same('A fraction is cut off: `1.7` is `1`.', edge('minlen=1.7'), edge('minlen=1')),
    same('In the other engines you cannot set the length of an edge.', by('circo', edge('len=5 minlen=3')), by('circo', edge(''))),
    same('In its other modes, and in circo, osage and sfdp, `weight` does nothing', by('neato', 'graph { a -- b -- c -- a; a -- d [weight=9] }'), by('neato', 'graph { a -- b -- c -- a; a -- d }')),
  ],
  'cluster-edges': [
    same('Without it, `lhead` and `ltail` do nothing', `digraph { ${TWO_CLUSTERS} a -> b [lhead=cluster_y] }`, `digraph { ${TWO_CLUSTERS} a -> b }`),
    silent('and there is no warning', `digraph { ${TWO_CLUSTERS} a -> b [lhead=cluster_y] }`),
    warns('dot draws the edge up to the node and writes a warning', `digraph { compound=true; ${TWO_CLUSTERS} a -> b [lhead=cluster_x] }`, 'cluster'),
    same('Only the dot engine does this.', by('neato', `digraph { compound=true; ${TWO_CLUSTERS} a -> b [lhead=cluster_y] }`), by('neato', `digraph { compound=true; ${TWO_CLUSTERS} a -> b }`)),
  ],
};

