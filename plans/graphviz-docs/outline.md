<!-- SPDX-License-Identifier: EPL-2.0 -->
# Outline of the docs

Proposed by T2 (#474), approved by the user on 2026-12-29. 53 topic pages hold all 543 features in the catalog, each on one page.

The pages are grouped by what the reader wants to do, not by graphviz.org's layout. An A–Z index (T5) finds every keyword.

Besides these pages there are the index and A–Z pages (T5), the tutorials (T10) and the plugins page (T11).

## Pilots for T5

- **Simple:** `cluster-edges`, three attributes that work together
- **Hard:** `html-tables`, the page with the most detail and the longest samples

## Pages

| Group | Page | What the reader wants | Features | Task |
|---|---|---|---|---|
| The DOT language | [Graphs, nodes and edges](#graphs) | Write a graph: what is in a DOT file | 10 | T6 |
|  | [Setting attributes](#attributes) | Set an attribute on one thing, or on everything that follows | 6 | T6 |
|  | [Names, strings and comments](#names) | Write names with spaces, long strings and comments | 10 | T6 |
| Nodes | [Node shapes](#shapes) | Choose a shape for a node | 34 | T6 |
|  | [Symbols: files, databases, components](#symbol-shapes) | Draw a file, a database or a component | 6 | T6 |
|  | [Synthetic biology shapes](#biology-shapes) | Draw a genetic circuit | 20 | T6 |
|  | [Your own polygons](#polygons) | Draw a polygon that has no name | 7 | T6 |
|  | [Node size](#node-size) | Make nodes larger, smaller or all the same | 5 | T6 |
|  | [Images in nodes](#images) | Put a picture in a node | 7 | T6 |
|  | [Records](#records) | Split a node into fields | 3 | T6 |
| Text | [Labels](#labels) | Write the text of a node, edge or graph | 14 | T6 |
|  | [Where labels go](#label-position) | Put a title above the drawing, or a label beside a node | 4 | T6 |
|  | [Fonts](#fonts) | Change the font, its size and its colour | 4 | T6 |
|  | [HTML-like labels: text](#html-text) | Mix bold, colours and sizes in one label | 14 | T6 |
|  | [HTML-like labels: tables](#html-tables) | Lay out a node as a table | 25 | T6 |
|  | [HTML-like labels: borders, colours, links](#html-table-looks) | Style the cells of a table, link them and join edges to them | 28 | T6 |
|  | [LaTeX math](#math) | Write a formula in a label | 2 | T6 |
| Edges | [Arrowheads](#arrows) | Choose the ends of an edge | 26 | T7 |
|  | [Where edges touch a node](#ports) | Start or end an edge at a side or a field | 7 | T7 |
|  | [Edge labels](#edge-labels) | Label an edge, or only its ends | 10 | T7 |
|  | [Edge routing](#routing) | Draw edges curved, straight or with right angles | 3 | T7 |
|  | [Parallel and shared edges](#parallel-edges) | Draw several edges between two nodes, or merge them | 5 | T7 |
|  | [Edge length and weight](#edge-length) | Make an edge longer, shorter or straighter | 3 | T7 |
|  | [Edges to clusters](#cluster-edges) | End an edge at the border of a cluster | 3 | T7 |
| Arrangement | [Clusters](#clusters) | Draw a box around some nodes | 4 | T8 |
|  | [Direction](#direction) | Draw from left to right | 2 | T8 |
|  | [Ranks](#ranks) | Put nodes on the same level | 5 | T8 |
|  | [Order within a rank](#node-order) | Keep nodes in the order you wrote them | 2 | T8 |
|  | [Spacing](#spacing) | Spread nodes out, or leave room at the edges | 4 | T8 |
|  | [Size of the drawing](#drawing-size) | Fit the drawing in a space | 7 | T8 |
|  | [Rotation](#rotation) | Turn the whole drawing | 2 | T8 |
| Colour and style | [Colours](#colors) | Name a colour | 9 | T8 |
|  | [Colour schemes](#color-schemes) | Use colours that go well together | 36 | T8 |
|  | [Fills and gradients](#fills) | Fill a node, a cluster or the background | 11 | T8 |
|  | [Lines and corners](#line-styles) | Draw lines dashed, thick or not at all | 13 | T8 |
|  | [Layers and drawing order](#layers) | Show parts of a drawing, or draw nodes over edges | 9 | T8 |
|  | [Drawing on the background](#background) | Draw your own shapes behind the graph | 2 | T8 |
| Layout engines | [Choosing a layout engine](#engines) | Find the engine that suits a graph | 1 | T9 |
|  | [dot: layers](#dot) | Tune a layered drawing | 7 | T9 |
|  | [neato: springs](#neato) | Tune a drawing of a network | 10 | T9 |
|  | [fdp: springs with clusters](#fdp) | Draw a network that has clusters | 4 | T9 |
|  | [sfdp: large graphs](#sfdp) | Draw thousands of nodes | 10 | T9 |
|  | [circo and twopi: circles](#circo-twopi) | Draw rings, or circles around a centre | 5 | T9 |
|  | [osage and patchwork: boxes](#osage-patchwork) | Pack clusters, or draw a treemap | 4 | T9 |
|  | [Your own positions](#positions) | Say where nodes go, and only draw | 14 | T9 |
|  | [Removing overlaps](#overlap) | Stop nodes from covering each other | 8 | T9 |
|  | [Packing separate parts](#packing) | Arrange the parts of a graph that is not connected | 4 | T9 |
| Links and output | [Links and tooltips](#links) | Make nodes and edges clickable | 20 | T9 |
|  | [SVG, CSS and ids](#svg) | Style the SVG on your page | 5 | T9 |
|  | [Data formats](#formats) | Get positions and drawing steps as text | 8 | T9 |
|  | [Image maps](#image-maps) | Make a picture clickable | 4 | T9 |
|  | [What the layout writes back](#results) | Read positions and sizes from the output | 12 | T9 |
|  | [What is not supported](#not-supported) | Check whether something works here, and what to use instead | 65 | T9 |

## Topics listed for each task

- **T6:** `graphs`, `attributes`, `names`, `shapes`, `symbol-shapes`, `biology-shapes`, `polygons`, `node-size`, `images`, `records`, `labels`, `label-position`, `fonts`, `html-text`, `html-tables`, `html-table-looks`, `math`
- **T7:** `arrows`, `ports`, `edge-labels`, `routing`, `parallel-edges`, `edge-length`, `cluster-edges`
- **T8:** `clusters`, `direction`, `ranks`, `node-order`, `spacing`, `drawing-size`, `rotation`, `colors`, `color-schemes`, `fills`, `line-styles`, `layers`, `background`
- **T9:** `engines`, `dot`, `neato`, `fdp`, `sfdp`, `circo-twopi`, `osage-patchwork`, `positions`, `overlap`, `packing`, `links`, `svg`, `formats`, `image-maps`, `results`, `not-supported`

## Features on each page

A feature marked † is not documented by Graphviz. One marked ‡ works only in part, or not at all, in dot-engine; the catalog says how.

### The DOT language

#### Graphs, nodes and edges {#graphs}

`docs/graphs` (T6)

`syntax:graph`, `syntax:digraph`, `syntax:strict`, `syntax:empty-graph`, `syntax:node`, `syntax:edge`, `syntax:edge-operator`, `syntax:edge-chain`, `syntax:node-group`, `syntax:node-list`†

#### Setting attributes {#attributes}

`docs/attributes` (T6)

`syntax:attribute-list`, `syntax:multiple-attribute-lists`, `syntax:graph-attributes`, `syntax:graph-assignment`, `syntax:subgraph`, `type:bool`

#### Names, strings and comments {#names}

`docs/names` (T6)

`syntax:unquoted-name`, `syntax:number`, `syntax:quoted-string`, `syntax:html-string`, `syntax:string-concatenation`, `syntax:line-continuation`, `syntax:line-comment`, `syntax:block-comment`, `syntax:hash-comment`, `attribute:comment`

### Nodes

#### Node shapes {#shapes}

`docs/shapes` (T6)

`attribute:shape`, `type:shape`, `shape:box`, `shape:rect`, `shape:rectangle`, `shape:square`, `shape:ellipse`, `shape:oval`, `shape:circle`, `shape:egg`, `shape:diamond`, `shape:triangle`, `shape:invtriangle`, `shape:trapezium`, `shape:invtrapezium`, `shape:parallelogram`, `shape:pentagon`, `shape:hexagon`, `shape:septagon`, `shape:octagon`, `shape:house`, `shape:invhouse`, `shape:star`, `shape:plaintext`, `shape:plain`, `shape:none`, `shape:point`, `shape:doublecircle`, `shape:doubleoctagon`, `shape:tripleoctagon`, `shape:Mcircle`, `shape:Mdiamond`, `shape:Msquare`, `shape:underline`

#### Symbols: files, databases, components {#symbol-shapes}

`docs/symbol-shapes` (T6)

`shape:box3d`, `shape:component`, `shape:cylinder`, `shape:folder`, `shape:note`, `shape:tab`

#### Synthetic biology shapes {#biology-shapes}

`docs/biology-shapes` (T6)

`shape:assembly`, `shape:cds`, `shape:fivepoverhang`, `shape:insulator`, `shape:larrow`, `shape:lpromoter`, `shape:noverhang`, `shape:primersite`, `shape:promoter`, `shape:proteasesite`, `shape:proteinstab`, `shape:rarrow`, `shape:restrictionsite`, `shape:ribosite`, `shape:rnastab`, `shape:rpromoter`, `shape:signature`, `shape:terminator`, `shape:threepoverhang`, `shape:utr`

#### Your own polygons {#polygons}

`docs/polygons` (T6)

`shape:polygon`, `attribute:sides`, `attribute:skew`, `attribute:distortion`, `attribute:orientation`, `attribute:regular`, `attribute:peripheries`

#### Node size {#node-size}

`docs/node-size` (T6)

`attribute:width`, `attribute:height`, `attribute:fixedsize`, `attribute:margin`, `type:addPoint`

#### Images in nodes {#images}

`docs/images` (T6)

`attribute:image`, `attribute:imagepos`, `attribute:imagescale`, `attribute:imagepath`‡, `attribute:shapefile`, `shape:custom`, `shape:epsf`‡

#### Records {#records}

`docs/records` (T6)

`shape:record`, `shape:Mrecord`, `syntax:record-fields`

### Text

#### Labels {#labels}

`docs/labels` (T6)

`attribute:label`, `attribute:nojustify`, `type:lblString`, `type:escString`, `syntax:escape-N`, `syntax:escape-G`, `syntax:escape-E`, `syntax:escape-T`, `syntax:escape-H`, `syntax:escape-L`, `syntax:escape-newline`, `syntax:escape-left`, `syntax:escape-right`, `syntax:entity`

#### Where labels go {#label-position}

`docs/label-position` (T6)

`attribute:labelloc`, `attribute:labeljust`, `attribute:xlabel`, `attribute:forcelabels`

#### Fonts {#fonts}

`docs/fonts` (T6)

`attribute:fontname`, `attribute:fontsize`, `attribute:fontcolor`‡, `attribute:fontnames`

#### HTML-like labels: text {#html-text}

`docs/html-text` (T6)

`html:B`, `html:I`, `html:U`, `html:O`, `html:S`, `html:SUB`, `html:SUP`, `html:BR`, `html:BR.ALIGN`, `html:FONT`, `html:FONT.COLOR`, `html:FONT.FACE`, `html:FONT.POINT-SIZE`, `html:comment`

#### HTML-like labels: tables {#html-tables}

`docs/html-tables` (T6)

`html:TABLE`, `html:TR`, `html:TH`†, `html:TD`, `html:HR`, `html:VR`, `html:TABLE.ROWS`, `html:TABLE.COLUMNS`, `html:TD.COLSPAN`, `html:TD.ROWSPAN`, `html:TABLE.WIDTH`, `html:TABLE.HEIGHT`, `html:TABLE.FIXEDSIZE`, `html:TD.WIDTH`, `html:TD.HEIGHT`, `html:TD.FIXEDSIZE`, `html:TABLE.ALIGN`, `html:TABLE.VALIGN`, `html:TD.ALIGN`, `html:TD.VALIGN`, `html:TD.BALIGN`, `html:TABLE.CELLPADDING`, `html:TABLE.CELLSPACING`, `html:TD.CELLPADDING`, `html:TD.CELLSPACING`

#### HTML-like labels: borders, colours, links {#html-table-looks}

`docs/html-table-looks` (T6)

`html:TABLE.BORDER`, `html:TABLE.CELLBORDER`, `html:TD.BORDER`, `html:TABLE.SIDES`, `html:TD.SIDES`, `html:TABLE.COLOR`, `html:TD.COLOR`, `html:TABLE.BGCOLOR`, `html:TD.BGCOLOR`, `html:TABLE.GRADIENTANGLE`, `html:TD.GRADIENTANGLE`, `html:TABLE.STYLE`, `html:TD.STYLE`, `html:TABLE.PORT`, `html:TD.PORT`, `html:TABLE.HREF`, `html:TD.HREF`, `html:TABLE.TARGET`, `html:TD.TARGET`, `html:TABLE.TITLE`, `html:TD.TITLE`, `html:TABLE.TOOLTIP`, `html:TD.TOOLTIP`, `html:TABLE.ID`, `html:TD.ID`, `html:IMG`, `html:IMG.SRC`, `html:IMG.SCALE`

#### LaTeX math {#math}

`docs/math` (T6)

`attribute:labelformat`†, `html:MATH`†

### Edges

#### Arrowheads {#arrows}

`docs/arrows` (T7)

`attribute:dir`, `attribute:arrowhead`‡, `attribute:arrowtail`‡, `attribute:arrowsize`, `type:arrowType`, `type:dirType`, `arrow:box`, `arrow:crow`, `arrow:curve`, `arrow:diamond`, `arrow:dot`, `arrow:e`, `arrow:empty`, `arrow:half`, `arrow:icurve`, `arrow:inv`, `arrow:invempty`, `arrow:l`‡, `arrow:multiple`, `arrow:none`, `arrow:normal`, `arrow:o`‡, `arrow:open`, `arrow:r`‡, `arrow:tee`, `arrow:vee`

#### Where edges touch a node {#ports}

`docs/ports` (T7)

`attribute:headport`, `attribute:tailport`, `attribute:headclip`, `attribute:tailclip`, `type:portPos`, `syntax:port`, `syntax:compass-point`

#### Edge labels {#edge-labels}

`docs/edge-labels` (T7)

`attribute:headlabel`, `attribute:taillabel`, `attribute:labelangle`‡, `attribute:labeldistance`‡, `attribute:labelfontname`, `attribute:labelfontsize`, `attribute:labelfontcolor`, `attribute:labelfloat`, `attribute:labelaligned`†, `attribute:decorate`

#### Edge routing {#routing}

`docs/routing` (T7)

`attribute:splines`‡, `attribute:radius`, `type:splineType`

#### Parallel and shared edges {#parallel-edges}

`docs/parallel-edges` (T7)

`syntax:key`†, `color:parallel`, `attribute:concentrate`, `attribute:samehead`, `attribute:sametail`

#### Edge length and weight {#edge-length}

`docs/edge-length` (T7)

`attribute:len`, `attribute:minlen`, `attribute:weight`

#### Edges to clusters {#cluster-edges}

`docs/cluster-edges` (T7)

`attribute:compound`, `attribute:lhead`, `attribute:ltail`

### Arrangement

#### Clusters {#clusters}

`docs/clusters` (T8)

`syntax:cluster`, `attribute:cluster`, `attribute:clusterrank`, `type:clusterMode`

#### Direction {#direction}

`docs/direction` (T8)

`attribute:rankdir`, `type:rankdir`

#### Ranks {#ranks}

`docs/ranks` (T8)

`attribute:rank`, `attribute:constraint`, `attribute:newrank`, `attribute:TBbalance`, `type:rankType`

#### Order within a rank {#node-order}

`docs/node-order` (T8)

`attribute:ordering`, `attribute:group`

#### Spacing {#spacing}

`docs/spacing` (T8)

`attribute:nodesep`, `attribute:ranksep`, `attribute:pad`, `type:doubleList`

#### Size of the drawing {#drawing-size}

`docs/drawing-size` (T8)

`attribute:size`, `attribute:ratio`‡, `attribute:viewport`, `attribute:dpi`, `attribute:resolution`, `attribute:quantum`, `type:viewPort`

#### Rotation {#rotation}

`docs/rotation` (T8)

`attribute:rotate`, `attribute:landscape`

### Colour and style

#### Colours {#colors}

`docs/colors` (T8)

`attribute:color`‡, `attribute:pencolor`‡, `type:color`, `color:rgb`, `color:rgba`‡, `color:hsv`, `color:transparent`, `color:x11`, `color:svg`

#### Colour schemes {#color-schemes}

`docs/color-schemes` (T8)

`attribute:colorscheme`, `color:accent`, `color:blues`, `color:brbg`, `color:bugn`, `color:bupu`, `color:dark2`, `color:gnbu`, `color:greens`, `color:greys`, `color:oranges`, `color:orrd`, `color:paired`, `color:pastel1`, `color:pastel2`, `color:piyg`, `color:prgn`, `color:pubu`, `color:pubugn`, `color:puor`, `color:purd`, `color:purples`, `color:rdbu`, `color:rdgy`, `color:rdpu`, `color:rdylbu`, `color:rdylgn`, `color:reds`, `color:set1`, `color:set2`, `color:set3`, `color:spectral`, `color:ylgn`, `color:ylgnbu`, `color:ylorbr`, `color:ylorrd`

#### Fills and gradients {#fills}

`docs/fills` (T8)

`attribute:fillcolor`, `attribute:bgcolor`‡, `attribute:gradientangle`, `type:colorList`, `color:gradient`, `color:weighted`, `style:filled`, `style:unfilled`†, `style:radial`, `style:striped`, `style:wedged`

#### Lines and corners {#line-styles}

`docs/line-styles` (T8)

`attribute:style`, `attribute:penwidth`, `type:style`, `style:solid`, `style:dashed`, `style:dotted`, `style:bold`, `style:invis`, `style:invisible`, `style:setlinewidth`, `style:tapered`, `style:rounded`, `style:diagonals`

#### Layers and drawing order {#layers}

`docs/layers` (T8)

`attribute:layer`, `attribute:layers`, `attribute:layerselect`, `attribute:layersep`, `attribute:layerlistsep`, `attribute:outputorder`, `type:layerList`, `type:layerRange`, `type:outputMode`

#### Drawing on the background {#background}

`docs/background` (T8)

`attribute:_background`, `type:xdot`

### Layout engines

#### Choosing a layout engine {#engines}

`docs/engines` (T9)

`attribute:layout`

#### dot: layers {#dot}

`docs/dot` (T9)

`engine:dot`, `attribute:remincross`, `attribute:mclimit`, `attribute:searchsize`, `attribute:nslimit`, `attribute:nslimit1`, `attribute:phase`†

#### neato: springs {#neato}

`docs/neato` (T9)

`engine:neato`, `attribute:mode`, `attribute:model`, `attribute:epsilon`, `attribute:maxiter`, `attribute:Damping`, `attribute:defaultdist`, `attribute:stresswt`†, `attribute:diredgeconstraints`‡, `attribute:levelsgap`

#### fdp: springs with clusters {#fdp}

`docs/fdp` (T9)

`engine:fdp`, `attribute:K`, `attribute:T0`†, `attribute:coords`†

#### sfdp: large graphs {#sfdp}

`docs/sfdp` (T9)

`engine:sfdp`, `attribute:quadtree`, `attribute:levels`, `attribute:repulsiveforce`, `attribute:smoothing`, `attribute:rotation`, `attribute:beautify`, `attribute:label_scheme`‡, `type:quadType`, `type:smoothType`

#### circo and twopi: circles {#circo-twopi}

`docs/circo-twopi` (T9)

`engine:circo`, `engine:twopi`, `attribute:mindist`, `attribute:oneblock`, `attribute:root`

#### osage and patchwork: boxes {#osage-patchwork}

`docs/osage-patchwork` (T9)

`engine:osage`, `engine:patchwork`, `attribute:area`, `attribute:inset`†

#### Your own positions {#positions}

`docs/positions` (T9)

`engine:nop`, `engine:nop1`, `engine:nop2`, `attribute:pos`, `attribute:pin`, `attribute:inputscale`, `attribute:notranslate`‡, `attribute:normalize`, `attribute:start`, `attribute:z`, `attribute:dim`, `attribute:dimen`, `type:point`, `type:startType`

#### Removing overlaps {#overlap}

`docs/overlap` (T9)

`attribute:overlap`, `attribute:overlap_scaling`, `attribute:overlap_shrink`, `attribute:voro_margin`, `attribute:scale`, `attribute:sep`, `attribute:esep`, `type:addDouble`

#### Packing separate parts {#packing}

`docs/packing` (T9)

`attribute:pack`, `attribute:packmode`, `attribute:sortv`, `type:packMode`

### Links and output

#### Links and tooltips {#links}

`docs/links` (T9)

`attribute:URL`, `attribute:href`, `attribute:target`, `attribute:tooltip`, `attribute:edgeURL`, `attribute:edgehref`, `attribute:edgetarget`, `attribute:edgetooltip`, `attribute:headURL`, `attribute:headhref`, `attribute:headtarget`, `attribute:headtooltip`, `attribute:tailURL`, `attribute:tailhref`, `attribute:tailtarget`, `attribute:tailtooltip`, `attribute:labelURL`, `attribute:labelhref`, `attribute:labeltarget`, `attribute:labeltooltip`

#### SVG, CSS and ids {#svg}

`docs/svg` (T9)

`format:svg`, `attribute:id`, `attribute:class`, `attribute:stylesheet`, `attribute:svgid`†

#### Data formats {#formats}

`docs/formats` (T9)

`format:dot`, `format:xdot`, `format:json`, `format:json0`, `format:plain`, `format:plain-ext`, `attribute:xdotversion`, `attribute:linelength`

#### Image maps {#image-maps}

`docs/image-maps` (T9)

`format:cmapx`, `format:cmapx_np`, `format:imap`, `format:imap_np`

#### What the layout writes back {#results}

`docs/results` (T9)

`attribute:bb`, `attribute:lp`, `attribute:head_lp`, `attribute:tail_lp`, `attribute:xlp`, `attribute:lwidth`, `attribute:lheight`, `attribute:rects`, `attribute:vertices`‡, `attribute:samplepoints`‡, `type:rect`, `type:pointList`‡

#### What is not supported {#not-supported}

`docs/not-supported` (T9)

`format:ascii`‡, `format:bmp`‡, `format:canon`‡, `format:cgimage`‡, `format:cmap`‡, `format:dot_json`‡, `format:emf`†‡, `format:emfplus`†‡, `format:eps`‡, `format:exr`‡, `format:fig`‡, `format:gd`‡, `format:gd2`‡, `format:gif`‡, `format:gv`‡, `format:icns`†‡, `format:ico`‡, `format:ismap`‡, `format:jp2`‡, `format:jpe`‡, `format:jpeg`‡, `format:jpg`‡, `format:kitty`‡, `format:kittyz`‡, `format:metafile`†‡, `format:pct`‡, `format:pdf`‡, `format:pic`‡, `format:pict`‡, `format:png`‡, `format:pov`‡, `format:ps`‡, `format:ps2`‡, `format:psd`‡, `format:sgi`‡, `format:svg_inline`‡, `format:svgz`‡, `format:tga`‡, `format:tif`‡, `format:tiff`‡, `format:tk`‡, `format:vrml`‡, `format:vt`‡, `format:vt-24bit`‡, `format:vt-4up`‡, `format:vt-6up`‡, `format:vt-8up`‡, `format:vt-8up2`‡, `format:wbmp`‡, `format:webp`‡, `format:x11`‡, `format:xdot1.2`‡, `format:xdot1.4`‡, `format:xdot_json`‡, `format:xlib`‡, `attribute:aspect`†‡, `attribute:center`‡, `attribute:page`‡, `attribute:pagedir`‡, `attribute:showboxes`‡, `attribute:odb`†‡, `attribute:truecolor`‡, `attribute:charset`‡, `attribute:fontpath`‡, `type:pagedir`‡
