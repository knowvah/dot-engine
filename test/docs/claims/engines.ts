// SPDX-License-Identifier: EPL-2.0
/** Claims of the pages on the layout engines. */
import {
  bug, differ, fails, higher, lacks, onlyHere, same, shows, silent, warns, wider, type Claims,
} from '../../helpers/docs-claims.js';
import { as, by, type Graph } from '../../helpers/docs-render.js';

const NET = 'a -- b -- c -- d -- a -- c; d -- e';
/** The same small network, drawn by an engine with some settings on the graph. */
const net = (engine: string, attributes = ''): Graph => by(engine, `graph { ${attributes} ${NET} }`);
const BIG = 'node [width=2]; a -- b -- c -- a';
const big = (engine: string, attributes = ''): Graph => by(engine, `graph { ${attributes} ${BIG} }`);
const parts = (engine: string, attributes = ''): Graph =>
  by(engine, `graph { ${attributes} a -- b; c -- d; e -- f }`);
const CLUSTERS = 'subgraph cluster_x { a; b } subgraph cluster_y { c }';

export const ENGINES: Claims = {
  engines: [
    same('It wins over the engine that the program asks for.', by('neato', 'graph { layout=dot; a -- b }'), 'graph { a -- b }'),
    fails('An unknown name is an error.', 'graph { layout=nothing; a }'),
  ],
  dot: [
    same('There is no limit by default.', net('dot', 'nslimit=1000; nslimit1=1000;'), net('dot')),
    lacks('with `3`, only the edges are missing', net('dot', 'phase=3;'), 'class="edge"'),
  ],
  neato: [
    warns('An unknown value gives a warning and counts as `major`.', net('neato', 'mode=fast;'), 'fast'),
    same('counts as `major`', net('neato', 'mode=fast;'), net('neato', 'mode=major;'), net('neato')),
    same('it is `KK`, not `kk`', net('neato', 'mode=kk;'), net('neato')),
    same('`Damping` works only here', net('neato', 'Damping=.3;'), net('neato')),
    differ('`Damping` works only here', net('neato', 'mode=KK; Damping=.3; maxiter=3;'), net('neato', 'mode=KK; maxiter=3;')),
    warns('Other numbers give a warning.', net('neato', 'stresswt=3;'), 'stresswt'),
    same('Only for `mode=KK`. The other modes [pack](./packing) the parts of a graph', parts('neato', 'defaultdist=9;'), parts('neato')),
    bug(498, shows('that value can put a node a few points away from where Graphviz has it', by('neato', 'digraph { mode=ipsep; diredgeconstraints=hier; a -> b; a -> c; b -> d; c -> d; d -> e; b -> e }'), 'width="185pt" height="172pt"')),
    same('Nodes may lie on top of each other.', big('neato', 'overlap=true;'), big('neato')),
  ],
  fdp: [
    differ('The length that an edge should have, in inches', net('fdp'), net('fdp', 'K=1;')),
    wider('so that the other edges get longer too', by('fdp', 'graph { a -- b [len=2] }'), by('fdp', 'graph { K=1; a -- b [len=2] }')),
    differ('works in fdp as well', net('fdp', 'maxiter=5;'), net('fdp')),
  ],
  sfdp: [
    lacks('It leaves out the boxes of clusters.', by('sfdp', `graph { ${CLUSTERS} a -- c }`), 'class="cluster"'),
    differ('the length of the edges, works here as well', net('sfdp'), net('sfdp', 'K=2;')),
    onlyHere(fails('Do not use `1` or `3` together with `overlap=prism`', net('sfdp', 'label_scheme=1; overlap=prism; "|edgelabel|x" -- a;'))),
    onlyHere(fails('dot-engine then stops with an error', net('sfdp', 'label_scheme=3; overlap=prism; "|edgelabel|x" -- a;'))),
  ],
  'circo-twopi': [
    wider('A smaller number makes smaller rings.', net('circo', 'mindist=.5;'), net('circo', 'mindist=3;')),
    bug(508, same('dot-engine then takes `1`, and Graphviz `0`', net('circo', 'mindist=-1;'), net('circo', 'mindist=1;'))),
    same('on a node, write `root=true`', by('twopi', `graph { root=e; ${NET} }`), by('twopi', `graph { ${NET}; e [root=true] }`)),
    bug(497, silent('In Graphviz, twopi also writes a warning.', net('twopi', 'root=zz;'))),
    same('If there is no such node, the engine chooses one itself.', net('twopi', 'root=zz;'), net('twopi')),
  ],
  'osage-patchwork': [
    lacks('Edges are left out.', by('patchwork', 'graph { a -- b }'), 'class="edge"'),
    same('and `width` and `height` do not count', by('patchwork', 'graph { a [width=3 height=2]; b }'), by('patchwork', 'graph { a; b }')),
    same('whatever its `shape` is', by('patchwork', 'graph { a [shape=star]; b }'), by('patchwork', 'graph { a; b }')),
    same('With `0` or less, a node gets `1`.', by('patchwork', 'graph { a [area=0]; b [area=2] }'), by('patchwork', 'graph { a [area=1]; b [area=2] }')),
    same('its own `area` counts only when it is empty', by('patchwork', 'graph { subgraph cluster_x { area=9; a } b }'), by('patchwork', 'graph { subgraph cluster_x { a } b }')),
  ],
  positions: [
    same('The other engines ignore it.', 'graph { a [pos="5,5"]; b }', 'graph { a; b }'),
    same('The same as the `!`', by('neato', 'graph { a [pos="0,0" pin=true]; b [pos="2,1" pin=true] }'), by('neato', 'graph { a [pos="0,0!"]; b [pos="2,1!"] }')),
    same('With `72` you can write points.', by('neato', 'graph { inputscale=72; a [pos="0,0!"]; b [pos="144,72!"] }'), by('neato', 'graph { a [pos="0,0!"]; b [pos="2,1!"] }')),
    same('Two names for one engine.', by('nop', 'graph { a [pos="0,0"]; b [pos="99,50"]; a -- b }'), onlyNop('nop1')),
    fails('If a node has no `pos`, that is an error.', by('nop', 'graph { a }')),
    bug(487, shows('In dot-engine it works only with `nop`.', as('dot', 'graph { notranslate=true; a [pos="1,1!"]; b [pos="3,2!"] }', 'neato'), 'pos="27,18"')),
    same('The same number gives the same drawing.', net('neato', 'start=5;'), net('neato', 'start=5;')),
    differ('Another start can give another drawing.', net('neato', 'mode=KK; start=5; maxiter=2;'), net('neato', 'mode=KK; start=6; maxiter=2;')),
    bug(506, same('In dot-engine, it is always the same one.', net('neato', 'start=random; maxiter=1;'), net('neato', 'start=random; maxiter=1;'), net('neato', 'maxiter=1;'))),
    same('If you set only `dimen`, it counts for both.', net('neato', 'dimen=3;'), net('neato', 'dim=3; dimen=3;')),
  ],
  overlap: [
    same('leaves the nodes where they are', big('neato', 'overlap=true;'), big('neato')),
    same('**`false`** or **`prism`** moves them apart', big('neato', 'overlap=false;'), big('neato', 'overlap=prism;')),
    same('dot has no need for it and ignores it.', big('dot', 'overlap=scale;'), big('dot')),
    warns('An unknown word gives a warning and counts as `false`.', big('neato', 'overlap=word;'), 'word'),
    same('counts as `false`', big('neato', 'overlap=word;'), big('neato', 'overlap=false;')),
    same('With `overlap=false`, a number without the `+` does nothing.', big('neato', 'overlap=false; sep=.5;'), big('neato', 'overlap=false;')),
    wider('How much room to leave around each node', big('neato', 'overlap=false; sep="+4";'), big('neato', 'overlap=false; sep="+30";')),
    wider('Multiplies the distances', net('neato'), net('neato', 'scale=2;')),
    same('It needs [`splines`](./routing#splines).', net('neato', 'esep="+1";'), net('neato')),
  ],
  packing: [
    differ('With `true`, dot packs the parts too.', parts('dot'), parts('dot', 'pack=true;')),
    same('In dot it turns packing on, too.', parts('dot', 'packmode="node";'), parts('dot', 'pack=true; packmode="node";')),
    higher('Fill the table column by column', parts('dot', 'packmode=array_3;'), parts('dot', 'packmode=array_c3;')),
    differ('Smaller numbers come first.', by('osage', 'graph { packmode=array_u; a [sortv=2]; b [sortv=1] }'), by('osage', 'graph { packmode=array_u; a [sortv=1]; b [sortv=2] }')),
  ],
};

/** The graph of the claim on nop, with its other name. */
function onlyNop(engine: string): Graph {
  return by(engine, 'graph { a [pos="0,0"]; b [pos="99,50"]; a -- b }');
}
