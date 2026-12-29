// SPDX-License-Identifier: EPL-2.0
/** Claims of the two tutorials. */
import { differ, same, silent, type Claims } from '../../helpers/docs-claims.js';
import { by } from '../../helpers/docs-render.js';

const net = (text: string): ReturnType<typeof by> => by('neato', `graph { ${text} }`);
const RING = 'a -- b -- c -- d -- a;';
const cluster = (name: string): string => `digraph { subgraph ${name} { a -> b } }`;
const BANK = 'subgraph cluster_bank { check -> pay }; order -> check';

export const TUTORIALS: Claims = {
  'tutorial-dot': [
    same('A chain saves typing', 'digraph { a -> b -> c }', 'digraph { a -> b; b -> c }'),
    same('braces lead to several nodes at once', 'digraph { a -> { b; c } }', 'digraph { a -> b; a -> c }'),
    differ('That is for what comes **after** it', 'digraph { a; node [shape=box]; b }', 'digraph { node [shape=box]; a; b }'),
    same('With any other name, there is no box.', cluster('shop'), 'digraph { a -> b }'),
    differ('whose name starts with `cluster`', cluster('cluster_shop'), 'digraph { a -> b }'),
    same('Set `compound=true`', `digraph { ${BANK} [lhead=cluster_bank] }`, `digraph { ${BANK} }`),
    differ('name the cluster in `lhead`', `digraph { compound=true; ${BANK} [lhead=cluster_bank] }`, `digraph { compound=true; ${BANK} }`),
    differ('makes the nodes as low as their text allows', ...['', 'height=.1'].map((h) => `digraph { a [shape=record ${h} label="x|y"] }`)),
  ],
  'tutorial-neato': [
    same('`rankdir` and `rank` do nothing', net(`rankdir=LR; { rank=same; a; c } ${RING}`), net(`{ a; c } ${RING}`)),
    same('Without it, that is `1`.', net('a -- b [len=1]; b -- c'), net('a -- b -- c')),
    same('The `weight` of an edge does nothing here', net(`a -- c [weight=50]; ${RING}`), net(`a -- c; ${RING}`)),
    differ('unless you also set `mode=KK`', ...['[weight=50]', ''].map((w) => net(`mode=KK; a -- c ${w}; ${RING}`))),
    differ('try another start', net(RING), net(`start=2; ${RING}`), net(`start=self; ${RING}`)),
    differ('but its spring is there', net(`a -- c [style=invis]; ${RING}`), net(RING)),
    differ('With `splines=true` they go around it.', ...['true', 'false'].map((s) => net(`splines=${s}; a [pos="0,0!"]; b [pos="1.5,0!"]; c [pos="3,0!"]; a -- b -- c; a -- c`))),
    silent('With `splines=true`', net('splines=true; a [pos="0,0!"]; b [pos="1.5,0!"]; c [pos="3,0!"]; a -- c')),
  ],
};
