// SPDX-License-Identifier: EPL-2.0
/** Claims of the pages on nodes and their labels. */
import {
  bug, differ, lacks, onlyHere, same, shows, silent, warns, wider, type Claims,
} from '../../helpers/docs-claims.js';

const node = (attributes: string): string => `graph { a [${attributes}] }`;
/** A node that is only a table. */
const table = (html: string): string => node(`shape=plain label=<${html}>`);
const cell = (attributes: string, text = 'x'): string =>
  table(`<TABLE><TR><TD ${attributes}>${text}</TD></TR></TABLE>`);

export const NODES: Claims = {
  shapes: [
    same('A node is an ellipse until you say otherwise.', node('shape=ellipse'), 'graph { a }'),
    wider('So shapes with slanted sides, such as a triangle or a star, get much larger', node('shape=box label="some text"'), node('shape=triangle label="some text"')),
    warns('For a name that does not exist you get a box and a warning.', node('shape=Box'), 'using box for unknown shape Box'),
    same('are three names for one shape', node('shape=box'), node('shape=rect'), node('shape=rectangle')),
    same('`oval` is another name for `ellipse`', node('shape=oval'), node('shape=ellipse')),
    same('`plaintext` and `none` are the same', node('shape=plaintext'), node('shape=none')),
    wider('`plain` has no room around it at all', node('shape=plain'), node('shape=plaintext')),
    shows('the background is a filled box', node('shape=plaintext style=filled'), '<polygon fill="lightgrey"'),
    lacks('It does not show its label.', node('shape=point label=x'), '<text'),
    same('the smaller of the two counts', node('shape=point width=1 height=.5'), node('shape=point width=.5')),
  ],
  'symbol-shapes': [
    bug(501, lacks('A cylinder always has one outline here.', node('shape=cylinder peripheries=2 width=2 height=2 fixedsize=true'), 'M148,-134.91')),
  ],
  'biology-shapes': [
    differ('`labelloc=b` puts the text at the bottom', node('shape=promoter height=.9'), node('shape=promoter height=.9 labelloc=b')),
  ],
  polygons: [
    same('work **only** with `shape=polygon`', node('shape=box sides=5 skew=.5 distortion=.5'), node('shape=box')),
    same('With `0`, `1` or `2` you get an ellipse.', ...[0, 1, 2].map((n) => node(`shape=polygon sides=${n}`))),
    same('It does nothing for `star`, `cylinder`, `plaintext` and records', node('shape=star orientation=20'), node('shape=star')),
    same('Any value that begins with an `l` does.', 'graph { orientation=landscape; a -- b }', 'graph { orientation=l; a -- b }'),
    same('With `regular=true`, a box is a square and an ellipse is a circle.', node('shape=box regular=true'), node('shape=square')),
    lacks('`0` takes the outline away', node('shape=box peripheries=0'), '<polygon fill="none" stroke="black"'),
    same('A cluster can have one outline or none; a larger number still draws one.', 'graph { subgraph cluster_a { peripheries=3; a } }', 'graph { subgraph cluster_a { a } }'),
  ],
  'node-size': [
    same('but not smaller than `width` and `height`', node('width=.75 height=.5'), 'graph { a }'),
    wider('It still grows when its text needs more.', node('width=.1'), node('width=.1 label="a long text"')),
    same('use the larger of the two for both', node('shape=circle width=1 height=2'), node('shape=circle width=2')),
    warns('It then sticks out, with a warning.', node('fixedsize=true label="a long text"'), 'size too small for label'),
    silent('There is no warning.', node('fixedsize=shape label="a long text"')),
    same('and only the first number counts', 'graph { subgraph cluster_a { margin="20,5"; a } }', 'graph { subgraph cluster_a { margin=20; a } }'),
    differ('One number counts for all sides.', node('shape=box margin=.5'), node('shape=box margin="0.5,0.1"')),
  ],
  images: [
    onlyHere(warns('Otherwise there is a warning, and no picture.', node('image="unknown.svg"'), 'No such file or directory')),
    same('a box as large as the picture, whatever `shape` says', node('shapefile="/samples/none.svg" shape=star'), node('shapefile="/samples/none.svg"')),
    warns('that shape is an empty box, and there is a warning', node('shape=custom'), 'No'),
    onlyHere(same('so this does nothing here: write the whole address in `image`', 'graph { imagepath="/x"; a }', 'graph { a }')),
    bug(491, same('Edges go to its centre.', 'digraph { a -> b; b [shape=epsf] }', 'digraph { a -> b [headclip=false]; b [shape=epsf] }')),
  ],
  labels: [
    same('A node shows its name until you give it one.', node('label=a'), 'graph { a }'),
    lacks('`label=""` leaves the node empty', node('label=""'), '<text'),
    differ('`\\n` in the middle, `\\l` at the left, and `\\r` at the right', ...['n', 'l', 'r'].map((c) => node(`label="a long line\\${c}b\\${c}"`))),
    shows('To write a backslash, use two', node('label="C:\\\\temp"'), 'C:\\temp</text>'),
    same('`\\N` is the name of the node.', node('label="\\N"'), 'graph { a }'),
    shows('`\\G` is the name of the graph, or of the cluster', 'graph G1 { subgraph cluster_a { label="\\G"; a } }', '>cluster_a</text>'),
    shows('`\\L` is the label itself.', node('label=one URL="\\L!"'), 'xlink:href="one!"'),
    shows('these codes and `\\E`, `\\T` and `\\H` need two backslashes', node('label=one tooltip="\\\\L \\\\N"'), 'xlink:title="one a"'),
    shows('With one, you only get the letter.', node('label=one tooltip="\\L!"'), 'xlink:title="L!"'),
    shows('`\\E` is both, with the operator between them', 'digraph { a -> b [label="\\E \\T \\H"] }', 'a&#45;&gt;b a b</text>'),
    same('by name or number', node('label="&eacute;"'), node('label="&#233;"'), node('label="&#xe9;"')),
    same('nothing there', 'graph { nojustify=true; label="one\\ltwo two\\l"; a }', 'graph { label="one\\ltwo two\\l"; a }'),
  ],
  'label-position': [
    same('The label of the graph is below the drawing', 'graph { label=x; a }', 'graph { label=x; labelloc=b; a }'),
    same('that of a cluster is at the top inside it', 'graph { subgraph cluster_a { label=x; a } }', 'graph { subgraph cluster_a { label=x; labelloc=t; a } }'),
    same('A cluster takes this over from the graph if the graph sets it first.', 'graph { labelloc=b; subgraph cluster_a { label=x; a } }', 'graph { labelloc=b; subgraph cluster_a { label=x; labelloc=b; a } }'),
    same('if the graph sets it first', 'graph { subgraph cluster_a { label=x; a } labelloc=b }', 'graph { subgraph cluster_a { label=x; a } }'),
    same('It does nothing on a node.', node('width=3 labeljust=l'), node('width=3')),
  ],
  fonts: [
    shows('Text is black, 14 points high, and in Times', 'graph { a }', 'font-family="Times,serif" font-size="14.00">a<'),
    lacks('The graph, nodes and edges are set apart from each other.', 'graph { fontsize=30; a }', 'font-size="30.00"'),
    shows('work for the fonts that every PostScript printer has', node('fontname="Helvetica-Bold"'), 'font-weight="bold"'),
    wider('Nodes grow with it.', node('label="a long text"'), node('label="a long text" fontsize=28')),
    bug(502, lacks('Graphviz takes a smaller number as 1, and dot-engine does not yet', node('fontsize=.5'), 'font-size="1.00"')),
    bug(489, lacks('`none` gives black text, where Graphviz draws no text at all', node('fontcolor=none'), 'fill-opacity="0.000000"')),
    bug(490, warns('A list of colours gives black text too, with a warning.', node('fontcolor="red:blue"'), 'red:blue is not a known color')),
    shows('Helvetica becomes `sans-Serif` and Courier `monospace`', 'graph { fontnames=svg; a [fontname=Helvetica]; b [fontname=Courier] }', 'font-family="sans-Serif"', 'font-family="monospace"'),
    shows('and a general one is added', node('fontname=Helvetica'), 'font-family="Helvetica,sans-Serif"'),
  ],
  'html-text': [
    onlyHere(lacks('the node is drawn without its label, and there is an error', 'graph { a; b [label=<<BR>x>] }', '>x<')),
    lacks('Text between', node('label=<x<!-- secret -->y>'), 'secret'),
    shows('It does not get smaller.', node('label=<x<SUB>2</SUB>>'), 'font-size="14.00">2<'),
    differ('It only looks like HTML.', node('label=<<B>x</B>>'), node('label=<<I>x</I>>'), node('label=<<U>x</U>>'), node('label=<<O>x</O>>'), node('label=<<S>x</S>>')),
  ],
  'html-tables': [
    same('Names can be in capitals or not.', table('<TABLE><TR><TD>x</TD></TR></TABLE>'), table('<table><tr><td>x</td></tr></table>')),
    same('Another name for `TR`.', table('<TABLE><TH><TD>x</TD></TH></TABLE>'), table('<TABLE><TR><TD>x</TD></TR></TABLE>')),
    wider('It still grows when its contents need more.', table('<TABLE WIDTH="30"><TR><TD>x</TD></TR></TABLE>'), table('<TABLE WIDTH="30"><TR><TD>a long text</TD></TR></TABLE>')),
    warns('Contents that do not fit stick out, with a warning.', table('<TABLE FIXEDSIZE="TRUE" WIDTH="20" HEIGHT="20"><TR><TD>a long text</TD></TR></TABLE>'), 'table size too small for content'),
    bug(500, shows('With `LEFT` it keeps its own width here', table('<TABLE><TR><TD WIDTH="140" HEIGHT="90"><TABLE FIXEDSIZE="TRUE" WIDTH="50" HEIGHT="30" ALIGN="LEFT"><TR><TD>x</TD></TR></TABLE></TD></TR></TABLE>'), '56,-63 56,-33')),
    differ('Set it on the table for all cells, or on one cell.', cell(''), cell('CELLPADDING="9"')),
    same('A cell accepts `CELLSPACING`, but it changes nothing', cell('CELLSPACING="20"'), cell('')),
  ],
  'html-table-looks': [
    same('An empty value gives all four sides.', cell('SIDES=""'), cell('')),
    shows('A cell without one takes that of its table', table('<TABLE COLOR="red"><TR><TD>x</TD></TR></TABLE>'), 'stroke="red"'),
    same('and a table that of its node', node('shape=plain color=red label=<<TABLE><TR><TD>x</TD></TR></TABLE>>'), node('shape=plain color=red label=<<TABLE COLOR="red"><TR><TD>x</TD></TR></TABLE>>')),
    differ('The others work there too.', ...['ROUNDED', 'DASHED', 'DOTTED', 'INVIS'].map((s) => table(`<TABLE STYLE="${s}"><TR><TD>x</TD></TR></TABLE>`))),
    same('`TARGET` does nothing without an `HREF`', cell('TARGET="_blank"'), cell('')),
    same('Two names for one thing', cell('TITLE="t"'), cell('TOOLTIP="t"')),
    bug(503, shows('With both, dot-engine shows `TITLE`, and Graphviz the last one.', cell('TITLE="one" TOOLTIP="two"'), 'xlink:title="one"')),
    lacks('It is written only if there is an `HREF`, a `TITLE` or a `TOOLTIP`', cell('ID="mine"'), 'mine'),
  ],
  math: [
    onlyHere(shows('"Install a math renderer"', node('labelformat=latex label="x^2"'), 'Install a math renderer')),
    onlyHere(warns('It does nothing for records and HTML-like labels, and gives a warning.', node('labelformat=latex shape=record label="x|y"'), 'labelformat')),
  ],
};

