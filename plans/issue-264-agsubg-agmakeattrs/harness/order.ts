// SPDX-License-Identifier: EPL-2.0
// The port's side of agsafeset-order.c: the same calls through the builder.
// Run from the repo root: npx tsx plans/issue-264-agsubg-agmakeattrs/harness/order.ts
// Its output must equal agsafeset-order.native-16.1.3.txt.
import { createGraph } from '../../../src/api/builder.js';
import { render } from '../../../src/render/public.js';
const root = createGraph({ directed: true, name: 'G' });
root.setAttr('label', 'R1');
const a = root.addSubgraph('cluster_a');
console.log(`a (created after root label=R1) label="${a.getAttr('label')}"`);
root.setAttr('label', 'R2');
console.log(`a (after root label=R2) label="${a.getAttr('label')}"`);
const b = a.addSubgraph('cluster_b');
console.log(`b (created in a after R2) label="${b.getAttr('label')}"`);
a.setAttr('label', 'A');
const c = a.addSubgraph('cluster_c');
console.log(`c (created in a after a label=A) label="${c.getAttr('label')}"`);
console.log(`b (unchanged) label="${b.getAttr('label')}"`);
b.addNode('x');
c.addNode('y');
process.stdout.write(render(root.graph, 'dot', { engine: 'dot' }));
