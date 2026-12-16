# Name readers: issue #404, T3

Every read of a node, edge or graph name in `src/` (non-test) at the T3 head,
classified (AD-4): **identity** (a map key, equality between two objects, a
derived object named after its original, or a copy that keeps the flag),
**text** (through `agNameOf`/`agNamesOf`: messages, labels, `\N \G \T \H \E`,
`cluster` and `%` prefix tests, svg titles, json names, comments), **writer**
(the raw name, asked `isHtmlValue` as `write.c` and `agcanonStr` ask
`aghtmlstr`). Reads of names of other things (fonts, shapes, arrows, ports,
symbols, html tags, errors) are left out. Made by `grep -rn "\.name\b\|agNameOf(\|agNamesOf("`
and a rule script, then read line by line.

Notes:

- `agnameof` returns the refstr itself, so a C caller that hands it to
  `agxset` (twopi's `root`) or to `agcanonStr` (write_plain) keeps the html
  flag; one that copies it into a buffer (`__%d:%s`, `cc%s_%d`, `_port_%s`)
  or prints it keeps only the text.
- A derived graph (fdp `derive.c`, circo `circular.c`, dot's aux graph) names
  its nodes `agnode(dg, agnameof(n), 1)`: a new root has its own dictionary,
  so `agstrdup` makes the name plain text, and an html `<a>` and a plain `a`
  would be one derived node in C. The port keys derived nodes by the raw name
  (identity), so the two stay two nodes there. No probe or corpus id holds
  such a pair; left as it is, noted here.
- The public API (`GvNode.name`, `getLayout`'s `NodeGeometry.name`) reports the
  stored name, mark included, as it did; `readGraph` gives the text and
  `htmlName`.

| file:line | class | why | code |
|---|---|---|---|
| src/api/builder.ts:162 | identity | public API reports the stored name (decisions.md: API contracts) | `return this._node.name;` |
| src/api/builder.ts:190 | identity | public API reports the stored name (decisions.md: API contracts) | `return this._edge.tail.name;` |
| src/api/builder.ts:194 | identity | public API reports the stored name (decisions.md: API contracts) | `return this._edge.head.name;` |
| src/api/builder.ts:274 | text | builder message; builder names are never html | ``Failed to resolve node '${ref}' in graph '${g.name}'`,` |
| src/api/edge-ops.ts:69 | identity | map key | `cur.nodes.set(edge.tail.name, edge.tail);` |
| src/api/edge-ops.ts:70 | identity | map key | `cur.nodes.set(edge.head.name, edge.head);` |
| src/api/geometry.ts:282 | identity | public API reports the stored name (decisions.md: API contracts) | `name: node.name,` |
| src/api/geometry.ts:358 | identity | public API reports the stored name (decisions.md: API contracts) | `tail: edge.tail.name,` |
| src/api/geometry.ts:359 | identity | public API reports the stored name (decisions.md: API contracts) | `head: edge.head.name,` |
| src/api/geometry.ts:395 | identity | public API reports the stored name (decisions.md: API contracts) | `name: sg.name,` |
| src/api/read-graph.ts:146 | text | readGraph view: text and htmlName flag | `name: plainText(node.name),` |
| src/api/read-graph.ts:147 | text | readGraph view: text and htmlName flag | `htmlName: isHtmlValue(node.name),` |
| src/common/clust-map.ts:38 | text | agnameof: message, label, title, prefix test or json/svg text | `const s = agNameOf(cl);` |
| src/common/clust-map.ts:68 | text | agnameof: message, label, title, prefix test or json/svg text | `if (agNameOf(g).toLowerCase().startsWith('cluster')) return true;` |
| src/common/compass-port.ts:375 | text | agnameof: message, label, title, prefix test or json/svg text | `agwarningf(`node ${agNameOf(n)}, port ${p} unrecognized`);` |
| src/common/compass-port.ts:385 | text | agnameof: message, label, title, prefix test or json/svg text | `agwarningf(`node ${agNameOf(n)}, port ${portname}, unrecognized compass point '${compass}'` |
| src/common/html-entities.ts:219 | text | agnameof: message, label, title, prefix test or json/svg text | `agwarningf(`Invalid ${uc + 1}-byte UTF8 found in input of graph ${agNameOf(st.g)} - ${LATI` |
| src/common/html-entities.ts:235 | text | agnameof: message, label, title, prefix test or json/svg text | `agwarningf(`UTF8 codes > 4 bytes are not currently supported (graph ${agNameOf(st.g)}) - $` |
| src/common/make-label.ts:76 | text | agnameof: message, label, title, prefix test or json/svg text | `const [tail, head] = agNamesOf(obj.tail, obj.head);` |
| src/common/make-label.ts:79 | text | agnameof: message, label, title, prefix test or json/svg text | `return `in label of ${obj instanceof Graph ? 'graph' : 'node'} ${agNameOf(obj)}`;` |
| src/common/multicolor.ts:236 | text | agnameof: message, label, title, prefix test or json/svg text | `const [tail, head] = agNamesOf(e.tail, e.head);` |
| src/common/nodeinit.ts:287 | text | agnameof: message, label, title, prefix test or json/svg text | `const [node, graph] = agNamesOf(n, n.root);` |
| src/common/poly-gencode.ts:105 | text | agnameof: message, label, title, prefix test or json/svg text | `wedgedEllipse(job, af, ctx.fillcolor, renderer, () => `in node ${agNameOf(ctx.node)}`);` |
| src/common/poly-gencode.ts:121 | text | agnameof: message, label, title, prefix test or json/svg text | `if (j === 0) stripedBox(job, af, ctx.fillcolor, true, renderer, () => `in node ${agNameOf(` |
| src/common/poly-init.ts:129 | text | agnameof: message, label, title, prefix test or json/svg text | `const content = isHtml ? htmlValueContent(labelAttr) : (labelAttr ?? agNameOf(n));` |
| src/common/poly-init.ts:163 | text | agnameof: message, label, title, prefix test or json/svg text | `agwarningf(`No or improper shapefile="${shapefile ?? '<nil>'}" for node "${agNameOf(n)}"`)` |
| src/common/poly-init.ts:172 | text | agnameof: message, label, title, prefix test or json/svg text | `agwarningf(`No or improper image="${image}" for node "${agNameOf(n)}"`);` |
| src/common/postproc.ts:236 | text | agnameof: message, label, title, prefix test or json/svg text | `agerrorf(`lost ${agNamesOf(e.tail, e.head).join(' ')} edge`);` |
| src/common/record.ts:428 | text | agnameof: message, label, title, prefix test or json/svg text | `const labelText = nodeAttrRaw(n, g, 'label') ?? agNameOf(n);` |
| src/common/splines-clip.ts:485 | text | agnameof: message, label, title, prefix test or json/svg text | `clipDump('S5_CLIP', agNameOf(cur.tail), agNameOf(cur.head), {` |
| src/common/splines-routespl.ts:67 | text | agnameof: message, label, title, prefix test or json/svg text | `return [agNameOf(realedge.tail), agNameOf(realedge.head)];` |
| src/common/splines-routespl.ts:346 | text | agnameof: message, label, title, prefix test or json/svg text | `const [tail, head] = agNamesOf(realedge.tail, realedge.head);` |
| src/common/splines-routespl.ts:367 | text | agnameof: message, label, title, prefix test or json/svg text | `agerrorf(`in routesplines, edge is a loop at ${agNameOf(realedge.head)}`);` |
| src/common/subst.ts:41 | text | agnameof: message, label, title, prefix test or json/svg text | `const [graph, node] = agNamesOf(n.root, n);` |
| src/common/subst.ts:61 | text | agnameof: message, label, title, prefix test or json/svg text | `const [graph, tail, head] = agNamesOf(e.tail.root, e.tail, e.head);` |
| src/common/subst.ts:73 | text | agnameof: message, label, title, prefix test or json/svg text | `return { ...LITERAL, G: agNameOf(g), L: labelTextOf(g.info) ?? LITERAL.L };` |
| src/gvc/device-cluster.ts:150 | text | agnameof: message, label, title, prefix test or json/svg text | `const { segs, error } = parseSegs(stripedFillSpec(sg), () => `in cluster ${agNameOf(sg)}`)` |
| src/gvc/device-cluster.ts:170 | text | agnameof: message, label, title, prefix test or json/svg text | `stripedBox(job, af, stripedFillSpec(sg), false, renderer, () => `in cluster ${agNameOf(sg)` |
| src/gvc/emit-gates.ts:64 | text | agnameof: message, label, title, prefix test or json/svg text | `gvrenderComment(renderer, job, agNameOf(n));` |
| src/gvc/emit-gates.ts:77 | text | agnameof: message, label, title, prefix test or json/svg text | `gvrenderComment(renderer, job, agNameOf(e.tail) + op + agNameOf(e.head));` |
| src/gvc/init-xdot.ts:27 | text | agnameof: message, label, title, prefix test or json/svg text | `agwarningf(`Could not parse "_background" attribute in graph ${agNameOf(g)}`);` |
| src/layout/circo/blocktree.ts:167 | identity | map key, equality, synthetic name, or a copy that keeps the flag (agset of the refstr) | `if (state.rootname) root = g.nodes.find((dn) => dn.name === state.rootname) ?? null;` |
| src/layout/circo/circular.ts:39 | identity | derived/aux object named after the original (C names it with agnameof text; same text for every non-colliding name) | `name: orig.name, orig,` |
| src/layout/circo/circular.ts:55 | identity | map key, equality, synthetic name, or a copy that keeps the flag (agset of the refstr) | `dg.nodes.set(n.name, dn);` |
| src/layout/circo/circular.ts:77 | identity | map key, equality, synthetic name, or a copy that keeps the flag (agset of the refstr) | `const tail = dg.nodes.get(e.tail.name);` |
| src/layout/circo/circular.ts:78 | identity | map key, equality, synthetic name, or a copy that keeps the flag (agset of the refstr) | `const head = dg.nodes.get(e.head.name);` |
| src/layout/circo/circular.ts:80 | identity | map key, equality, synthetic name, or a copy that keeps the flag (agset of the refstr) | `const key = [tail.name, head.name].sort().join('\0');` |
| src/layout/circo/circular.ts:97 | identity | map key, equality, synthetic name, or a copy that keeps the flag (agset of the refstr) | `const dn = dg.nodes.get(n.name);` |
| src/layout/circo/circular.ts:236 | identity | map key, equality, synthetic name, or a copy that keeps the flag (agset of the refstr) | `proxy.nodes.set(dn.name, dn.orig);` |
| src/layout/dot/classify.ts:100 | text | agnameof: message, label, title, prefix test or json/svg text | `const name = `${agNameOf(o.tail)}->${agNameOf(o.head)}`;` |
| src/layout/dot/cluster.ts:252 | identity | map key, equality, synthetic name, or a copy that keeps the flag (agset of the refstr) | `clust.nodes.delete(n.name);` |
| src/layout/dot/cluster.ts:268 | identity | map key, equality, synthetic name, or a copy that keeps the flag (agset of the refstr) | `g.nodes.delete(n.name);` |
| src/layout/dot/cluster.ts:287 | identity | map key, equality, synthetic name, or a copy that keeps the flag (agset of the refstr) | `if (sibs[i].nodes.get(n.name) === n) foreign = true;` |
| src/layout/dot/cluster.ts:305 | text | agnameof: message, label, title, prefix test or json/svg text | `const [node, cluster] = agNamesOf(n, g);` |
| src/layout/dot/compound.ts:49 | text | agnameof: message, label, title, prefix test or json/svg text | `const [tail, head] = agNamesOf(e.tail, e.head);` |
| src/layout/dot/compound.ts:260 | text | agnameof: message, label, title, prefix test or json/svg text | `const [tail, head] = agNamesOf(e.tail, e.head);` |
| src/layout/dot/conc.ts:248 | identity | map key, equality, synthetic name, or a copy that keeps the flag (agset of the refstr) | `return e !== undefined && g.nodes.has(e.tail.name) && g.nodes.has(e.head.name);` |
| src/layout/dot/conc.ts:265 | identity | map key, equality, synthetic name, or a copy that keeps the flag (agset of the refstr) | `if (g.nodes.has(n.name)) { maxi = i; } else break;` |
| src/layout/dot/conc.ts:284 | text | agnameof: message, label, title, prefix test or json/svg text | ``rebuild_vlists: rank lead ${agNameOf(lead)} not in order ` +` |
| src/layout/dot/conc.ts:307 | text | agnameof: message, label, title, prefix test or json/svg text | `if (maxi === -1) agwarningf(`degenerate concentrated rank ${agNameOf(g)},${r}`);` |
| src/layout/dot/fastgr.ts:389 | text | agnameof: message, label, title, prefix test or json/svg text | `return (n.info.node_type ?? NORMAL) !== NORMAL ? '%0' : agNameOf(n);` |
| src/layout/dot/flat-adj-record.ts:66 | text | agnameof: message, label, title, prefix test or json/svg text | `const [tail, head] = agNamesOf(tn, hn);` |
| src/layout/dot/mincross-build.ts:244 | text | agnameof: message, label, title, prefix test or json/svg text | `const [graph, node] = agNamesOf(g, { name, root: n.root });` |
| src/layout/dot/mincross-build.ts:401 | text | agnameof: message, label, title, prefix test or json/svg text | `agerrorf(`ordering '${ordering}' not recognized for node '${agNameOf(n)}'.`);` |
| src/layout/dot/mincross-utils.ts:123 | identity | map key, equality, synthetic name, or a copy that keeps the flag (agset of the refstr) | `return g.nodes.get(n.name) === n;` |
| src/layout/dot/ns-range.ts:103 | text | agnameof: message, label, title, prefix test or json/svg text | ``Edge weights at node "${agNameOf(v)}" sum past the 32-bit integer limit; lower the weight` |
| src/layout/dot/ns-range.ts:105 | text | agnameof: message, label, title, prefix test or json/svg text | `{ context: { node: agNameOf(v) } },` |
| src/layout/dot/pack-components.ts:109 | identity | map key, equality, synthetic name, or a copy that keeps the flag (agset of the refstr) | `if (target.nodes.get(n.name) !== n) continue;` |
| src/layout/dot/pack-components.ts:111 | identity | derived/aux object named after the original (C names it with agnameof text; same text for every non-colliding name) | `proj = agsubg(target, sub.name, true)!;` |
| src/layout/dot/pack-components.ts:123 | identity | map key, equality, synthetic name, or a copy that keeps the flag (agset of the refstr) | `proj.nodes.set(n.name, n);` |
| src/layout/dot/pack-components.ts:153 | identity | map key, equality, synthetic name, or a copy that keeps the flag (agset of the refstr) | `for (const n of nodesInSeq(root)) parent.set(n.name, n.name);` |
| src/layout/dot/pack-components.ts:154 | identity | map key, equality, synthetic name, or a copy that keeps the flag (agset of the refstr) | `for (const e of root.edges) ufUnionName(parent, e.tail.name, e.head.name);` |
| src/layout/dot/pack-components.ts:160 | identity | map key, equality, synthetic name, or a copy that keeps the flag (agset of the refstr) | `if (prev !== undefined) ufUnionName(parent, prev, n.name);` |
| src/layout/dot/pack-components.ts:161 | identity | map key, equality, synthetic name, or a copy that keeps the flag (agset of the refstr) | `prev = n.name;` |
| src/layout/dot/pack-components.ts:166 | identity | map key, equality, synthetic name, or a copy that keeps the flag (agset of the refstr) | `const r = ufFindName(parent, n.name);` |
| src/layout/dot/pack-components.ts:273 | text | agnameof: message, label, title, prefix test or json/svg text | `if (orig === undefined) throw new InternalError(`mapClust: no original for cluster ${agNam` |
| src/layout/dot/rank-dot2.ts:192 | identity | map key, equality, synthetic name, or a copy that keeps the flag (agset of the refstr) | `if (d2find(n) === n) n.info.rep = makeXnode(Xg, n.name, st);` |
| src/layout/dot/rank-minmax.ts:48 | text | agnameof: message, label, title, prefix test or json/svg text | ``${agNameOf(g.info.minset)} is constrained to both the first and last rank, using the firs` |
| src/layout/dot/rank.ts:231 | identity | map key, equality, synthetic name, or a copy that keeps the flag (agset of the refstr) | `if (clust.nodes.get(e.head.name) === e.head && !owned.has(e)) {` |
| src/layout/dot/rank.ts:269 | identity | map key, equality, synthetic name, or a copy that keeps the flag (agset of the refstr) | `if (!par.nodes.has(e.tail.name)) zapinlist(n.info.in, e);` |
| src/layout/dot/rank.ts:275 | identity | map key, equality, synthetic name, or a copy that keeps the flag (agset of the refstr) | `if (!par.nodes.has(e.head.name)) zapinlist(n.info.out, e);` |
| src/layout/dot/splines-clone.ts:46 | identity | derived/aux object named after the original (C names it with agnameof text; same text for every non-colliding name) | `const n = agnode(g, orign.name, true)!;` |
| src/layout/dot/splines-clone.ts:97 | identity | map key, equality, synthetic name, or a copy that keeps the flag (agset of the refstr) | `const e = new EdgeClass(tn, hn, orig.name);` |
| src/layout/fdp/cluster-edges.ts:49 | identity | map key, equality, synthetic name, or a copy that keeps the flag (agset of the refstr) | `const g = cmap.get(n.name) ?? null;` |
| src/layout/fdp/cluster-edges.ts:61 | identity | map key, equality, synthetic name, or a copy that keeps the flag (agset of the refstr) | `return `${t.name}\0${h.name}`;` |
| src/layout/fdp/cluster-edges.ts:97 | text | agnameof: message, label, title, prefix test or json/svg text | `const name = `__${idx.v}:${agNameOf(cg)}`;` |
| src/layout/fdp/cluster-edges.ts:154 | text | agnameof: message, label, title, prefix test or json/svg text | `agwarningf(`cluster cycle ${agNameOf(t)} -- ${agNameOf(t)} not supported`);` |
| src/layout/fdp/cluster-edges.ts:200 | text | agnameof: message, label, title, prefix test or json/svg text | `const [tail, cluster] = agNamesOf(t, hg);` |
| src/layout/fdp/cluster-edges.ts:217 | text | agnameof: message, label, title, prefix test or json/svg text | `const [head, cluster] = agNamesOf(h, tg);` |
| src/layout/fdp/cluster-edges.ts:233 | text | agnameof: message, label, title, prefix test or json/svg text | `const [tail, head] = agNamesOf(tg, hg);` |
| src/layout/fdp/cluster-edges.ts:238 | text | agnameof: message, label, title, prefix test or json/svg text | `const [head, tail] = agNamesOf(hg, tg);` |
| src/layout/fdp/cluster-edges.ts:255 | identity | map key, equality, synthetic name, or a copy that keeps the flag (agset of the refstr) | `return cg.nodes.has(n.name);` |
| src/layout/fdp/cluster-edges.ts:269 | identity | map key, equality, synthetic name, or a copy that keeps the flag (agset of the refstr) | `gr.nodes.delete(n.name);` |
| src/layout/fdp/cluster-edges.ts:313 | identity | map key, equality, synthetic name, or a copy that keeps the flag (agset of the refstr) | `const name = n.name.slice(n.name.indexOf(':') + 1);` |
| src/layout/fdp/cluster-edges.ts:366 | identity | map key, equality, synthetic name, or a copy that keeps the flag (agset of the refstr) | `return (e.tail.info.clustnode && e.tail.name.includes(':'))` |
| src/layout/fdp/cluster-edges.ts:367 | identity | map key, equality, synthetic name, or a copy that keeps the flag (agset of the refstr) | `\|\| (e.head.info.clustnode && e.head.name.includes(':'));` |
| src/layout/fdp/comp.ts:49 | identity | map key, equality, synthetic name, or a copy that keeps the flag (agset of the refstr) | `for (const n of sorted) subg.nodes.set(n.name, n);` |
| src/layout/fdp/comp.ts:53 | identity | map key, equality, synthetic name, or a copy that keeps the flag (agset of the refstr) | `if (subg.nodes.has(e.tail.name) && subg.nodes.has(e.head.name)) {` |
| src/layout/fdp/comp.ts:129 | text | agnameof: message, label, title, prefix test or json/svg text | `name: `cc${agNameOf(st.dg)}_${st.cCnt++ + st.counter.value}`,` |
| src/layout/fdp/comp.ts:140 | identity | derived/aux object named after the original (C names it with agnameof text; same text for every non-colliding name) | `const subg = buildComponent(st.dg, first.name, first.nodes);` |
| src/layout/fdp/comp.ts:159 | text | agnameof: message, label, title, prefix test or json/svg text | `buildComponent(dg, `cc${agNameOf(dg)}+${st.cCnt++ + st.counter.value}`, nodes));` |
| src/layout/fdp/derive.ts:110 | text | agnameof: message, label, title, prefix test or json/svg text | `agwarningf(`graph ${agNameOf(g)}, coord ${p}, expected four doubles`);` |
| src/layout/fdp/derive.ts:144 | identity | map key, equality, synthetic name, or a copy that keeps the flag (agset of the refstr) | `const dn = mkDeriveNode(dg, subg.name);` |
| src/layout/fdp/derive.ts:169 | text | agnameof: message, label, title, prefix test or json/svg text | `const [node, cluster, other] = agNamesOf(n, g, par);` |
| src/layout/fdp/derive.ts:182 | identity | map key, equality, synthetic name, or a copy that keeps the flag (agset of the refstr) | `const dn = mkDeriveNode(dg, n.name);` |
| src/layout/fdp/derive.ts:265 | text | agnameof: message, label, title, prefix test or json/svg text | `return `_port_${agNameOf(g)}_(${t})_(${h})_${e.seq}`;` |
| src/layout/fdp/layout.ts:371 | identity | map key, equality, synthetic name, or a copy that keeps the flag (agset of the refstr) | `cg.nodes.delete(n.name);` |
| src/layout/fdp/xlayout.ts:353 | text | agnameof: message, label, title, prefix test or json/svg text | ``fdp: removeOverlapAs mode "${mode}" reached for graph "${agNameOf(g)}" — ` +` |
| src/layout/neato/constraint-adjust.ts:224 | identity | map key, equality, synthetic name, or a copy that keeps the flag (agset of the refstr) | `const n = newCgNode(cg, p.np.name);` |
| src/layout/neato/constraint-adjust.ts:259 | identity | map key, equality, synthetic name, or a copy that keeps the flag (agset of the refstr) | `n = newCgNode(cg, p.np.name);` |
| src/layout/neato/edge-len.ts:48 | text | agnameof: message, label, title, prefix test or json/svg text | `agwarningf(`bad edge len "${s}" in ${agNameOf(g)} - setting to ${DEFAULT_EDGE_LEN.toFixed(` |
| src/layout/neato/index.ts:118 | text | agnameof: message, label, title, prefix test or json/svg text | `agwarningf(`edges in graph ${agNameOf(g.root)} have no len attribute. Hence, the mds model` |
| src/layout/neato/index.ts:122 | text | agnameof: message, label, title, prefix test or json/svg text | `agwarningf(`Unknown value ${p} for attribute "model" in graph ${agNameOf(g.root)} - ignore` |
| src/layout/neato/init-dim.ts:170 | text | agnameof: message, label, title, prefix test or json/svg text | `agerrorf(`node ${agNameOf(n)}, position ${p}, expected two doubles`);` |
| src/layout/neato/kk.ts:297 | text | agnameof: message, label, title, prefix test or json/svg text | `agwarningf(`Max. iterations (${st.maxIter}) reached on graph ${agNameOf(g)}`);` |
| src/layout/neato/kk.ts:325 | text | agnameof: message, label, title, prefix test or json/svg text | `agwarningf(`graph ${agNameOf(g)} is disconnected. Hence, the circuit model`);` |
| src/layout/neato/multispline.ts:346 | text | agnameof: message, label, title, prefix test or json/svg text | `const [tail, head] = agNamesOf(e.tail, e.head);` |
| src/layout/neato/poly.ts:158 | text | agnameof: message, label, title, prefix test or json/svg text | `throw new Error(`poly: node ${agNameOf(n)} has no polygon vertices`);` |
| src/layout/neato/splines-warn.ts:29 | text | agnameof: message, label, title, prefix test or json/svg text | `const [tail, head] = agNamesOf(e.tail, e.head);` |
| src/layout/neato/splines.ts:937 | identity | map key, equality, synthetic name, or a copy that keeps the flag (agset of the refstr) | `clustByName.set(c.name, c);` |
| src/layout/neato/start.ts:148 | text | agnameof: message, label, title, prefix test or json/svg text | `agwarningf(`Illegal value ${str} for attribute "mode" in graph ${agNameOf(g.root)} - ignor` |
| src/layout/osage/index.ts:89 | text | agnameof: message, label, title, prefix test or json/svg text | `if (agNameOf(g).toLowerCase().startsWith('cluster')) return true;` |
| src/layout/pack/ccomps.ts:18 | identity | map key, equality, synthetic name, or a copy that keeps the flag (agset of the refstr) | `if (visited.has(n.name)) continue;` |
| src/layout/pack/ccomps.ts:19 | identity | map key, equality, synthetic name, or a copy that keeps the flag (agset of the refstr) | `visited.add(n.name);` |
| src/layout/pack/ccomps.ts:22 | identity | map key, equality, synthetic name, or a copy that keeps the flag (agset of the refstr) | `if (e.tail === n && !visited.has(e.head.name)) stack.push(e.head);` |
| src/layout/pack/ccomps.ts:23 | identity | map key, equality, synthetic name, or a copy that keeps the flag (agset of the refstr) | `if (e.head === n && !visited.has(e.tail.name)) stack.push(e.tail);` |
| src/layout/pack/ccomps.ts:38 | identity | map key, equality, synthetic name, or a copy that keeps the flag (agset of the refstr) | `for (const n of [...nodes].sort((a, b) => a.id - b.id)) sg.nodes.set(n.name, n);` |
| src/layout/pack/ccomps.ts:70 | identity | map key, equality, synthetic name, or a copy that keeps the flag (agset of the refstr) | `for (const n of [...members].sort((a, b) => a.id - b.id)) existing.nodes.set(n.name, n);` |
| src/layout/pack/ccomps.ts:103 | identity | map key, equality, synthetic name, or a copy that keeps the flag (agset of the refstr) | `if (visited.has(n.name)) continue;` |
| src/layout/pack/ccomps.ts:135 | identity | map key, equality, synthetic name, or a copy that keeps the flag (agset of the refstr) | `if (visited.has(n.name) \|\| !n.info.pinned) continue;` |
| src/layout/pack/ccomps.ts:145 | identity | map key, equality, synthetic name, or a copy that keeps the flag (agset of the refstr) | `if (visited.has(n.name)) continue;` |
| src/layout/patchwork/index.ts:307 | text | agnameof: message, label, title, prefix test or json/svg text | `if (agNameOf(g).toLowerCase().startsWith('cluster')) return true;` |
| src/layout/sfdp/init.ts:210 | identity | map key, equality, synthetic name, or a copy that keeps the flag (agset of the refstr) | `if (!n.name.startsWith(EDGE_LABEL_NODE_PREFIX)) continue;` |
| src/layout/twopi/circle.ts:31 | text | agnameof: message, label, title, prefix test or json/svg text | `if (!d \|\| d.kind !== 'twopi') throw new InternalError(`twopi: missing rdata on node ${agNa` |
| src/layout/twopi/pipeline.ts:32 | identity | map key, equality, synthetic name, or a copy that keeps the flag (agset of the refstr) | `e => sg.nodes.has(e.tail.name) && sg.nodes.has(e.head.name),` |
| src/layout/twopi/pipeline.ts:38 | identity | map key, equality, synthetic name, or a copy that keeps the flag (agset of the refstr) | `if (globalRoot !== null && sg.nodes.has(globalRoot.name)) return globalRoot;` |
| src/layout/twopi/pipeline.ts:72 | identity | agset(g, "root", agnameof(ctr)): agxset finds the html refstr, so the value keeps the flag (twopiinit.c:149) | `g.attrs.set('root', center.name);` |
| src/layout/twopi/twopi-test-helpers.ts:25 | identity | derived/aux object named after the original (C names it with agnameof text; same text for every non-colliding name) | `g.edges.push(new Edge(t, h, `${t.name}-${h.name}`));` |
| src/model/cgraph-ops.ts:76 | text | agnameof itself | `export function agNameOf(obj: NamedObj): string {` |
| src/model/cgraph-ops.ts:77 | text | agNameOf itself: `textOf(obj.name)` | `return obj instanceof GraphClass && obj.anonymous ? `${LOCALNAMEPREFIX}${ANONYMOUS_ROOT_ID` |
| src/model/cgraph-ops.ts:89 | identity | map key, equality, synthetic name, or a copy that keeps the flag (agset of the refstr) | `return obj.name.startsWith(LOCALNAMEPREFIX) && !obj.root.ids.holds(kind, obj.name);` |
| src/model/cgraph-ops.ts:104 | text | agnameof itself | `for (const obj of objs) if (hasStaticName(obj)) buf = agNameOf(obj);` |
| src/model/cgraph-ops.ts:105 | text | agnameof itself | `return objs.map((obj) => (hasStaticName(obj) ? buf : agNameOf(obj))) as { [K in keyof T]: ` |
| src/model/cgraph-ops.ts:115 | text | agnameof: message, label, title, prefix test or json/svg text | `return agNameOf(g).startsWith(LOCALNAMEPREFIX);` |
| src/model/cgraph-ops.ts:231 | identity | map key, equality, synthetic name, or a copy that keeps the flag (agset of the refstr) | `const existing = g.nodes.get(n.name);` |
| src/model/cgraph-ops.ts:238 | identity | map key, equality, synthetic name, or a copy that keeps the flag (agset of the refstr) | `g.nodes.set(n.name, n);` |
| src/model/cgraph-ops.ts:251 | identity | map key, equality, synthetic name, or a copy that keeps the flag (agset of the refstr) | `cur.nodes.delete(n.name);` |
| src/model/cgraph-ops.ts:262 | identity | map key, equality, synthetic name, or a copy that keeps the flag (agset of the refstr) | `parent.subgraphs.delete(sg.name);` |
| src/model/edge.ts:107 | identity | map key, equality, synthetic name, or a copy that keeps the flag (agset of the refstr) | `this.name = name;` |
| src/model/graph.ts:242 | identity | map key, equality, synthetic name, or a copy that keeps the flag (agset of the refstr) | `this.name = name;` |
| src/model/node.ts:71 | identity | map key, equality, synthetic name, or a copy that keeps the flag (agset of the refstr) | `this.name = name;` |
| src/parser/builder.ts:181 | identity | map key, equality, synthetic name, or a copy that keeps the flag (agset of the refstr) | `g.nodes.set(node.name, node);` |
| src/parser/edge-index.ts:46 | identity | map key, equality, synthetic name, or a copy that keeps the flag (agset of the refstr) | `return n.name.startsWith(LOCALNAMEPREFIX) ? Number(n.name.slice(LOCALNAMEPREFIX.length)) :` |
| src/parser/index.ts:420 | writer | round-trip serializer (quoteId); no render output | `const nameStr = g.name ? ` ${quoteId(g.name)}` : '';` |
| src/parser/index.ts:444 | writer | round-trip serializer (quoteId); no render output | `if (nodeInChildSubgraph(g, node.name)) continue;` |
| src/parser/index.ts:445 | writer | round-trip serializer (quoteId); no render output | `const q = quoteId(node.name);` |
| src/parser/index.ts:460 | writer | round-trip serializer (quoteId); no render output | `if (edge.name === '') return edge.attrs;` |
| src/parser/index.ts:463 | writer | round-trip serializer (quoteId); no render output | `return attrs.set(EDGE_KEY, edge.name);` |
| src/parser/index.ts:473 | writer | round-trip serializer (quoteId); no render output | `lines.push(`  ${quoteId(edge.tail.name)} ${op} ${quoteId(edge.head.name)}${attr};`);` |
| src/render/dot/agwrite.ts:109 | writer | aghtmlstr asked of the name (write.c, agcanonStr) | `const nm = isAnonymous(g) ? '' : xdotId(g.name) + ' ';` |
| src/render/dot/agwrite.ts:113 | writer | aghtmlstr asked of the name (write.c, agcanonStr) | `const nm = isAnonymous(g) ? '' : 'subgraph ' + xdotId(g.name) + ' ';` |
| src/render/dot/agwrite.ts:275 | writer | aghtmlstr asked of the name (write.c, agcanonStr) | `const i = n.name.indexOf(':');` |
| src/render/dot/agwrite.ts:276 | writer | aghtmlstr asked of the name (write.c, agcanonStr) | `if (i >= 0) return n.name.slice(i + 1);` |
| src/render/dot/agwrite.ts:278 | writer | aghtmlstr asked of the name (write.c, agcanonStr) | `return n.name;` |
| src/render/dot/obj-record.ts:114 | writer | aghtmlstr asked of the name (write.c, agcanonStr) | `return textOf(e.name) === '' ? '' : e.name;` |
| src/render/json-cluster-edge.ts:100 | text | agnameof: message, label, title, prefix test or json/svg text | `if (isACluster(g)) insertCluster(map, agNameOf(g), gid);` |
| src/render/json.ts:357 | identity | map key, equality, synthetic name, or a copy that keeps the flag (agset of the refstr) | `for (const n of nodesInSeq(g)) nodeGid.set(n, n.info.clustnode ? lookupCluster(clusters, n` |
| src/render/json.ts:498 | text | agnameof: message, label, title, prefix test or json/svg text | `const o: JObj = { _gvid: ctx.nodeGid.get(n)!, name: agNameOf(n) };` |
| src/render/json.ts:500 | identity | map key, equality, synthetic name, or a copy that keeps the flag (agset of the refstr) | `const xd = ctx.draws?.node.get(n.name);` |
| src/render/json.ts:562 | text | agnameof: message, label, title, prefix test or json/svg text | `o.name = agNameOf(g); // write_hdr: agnameof (%1 for a nameless root)` |
| src/render/map.ts:121 | text | agnameof: message, label, title, prefix test or json/svg text | `const text = lbl !== undefined ? lbl.text : (n.attrs.get('label') ?? agNameOf(n));` |
| src/render/map.ts:154 | writer | aghtmlstr asked of the name (write.c, agcanonStr) | `out.push('node ' + agstrcanon(n.name) + ' ' + x + ' ' + y + ' ' + w + ' ' + h` |
| src/render/map.ts:181 | writer | writenodeandport: agcanonStr(agnameof(node)), html-aware | `let name = n.name;` |
| src/render/map.ts:405 | text | agnameof: message, label, title, prefix test or json/svg text | `return agNameOf(g);` |
| src/render/svg-cluster.ts:20 | text | agnameof: message, label, title, prefix test or json/svg text | `job.write('<title>' + escapeXmlTitle(agNameOf(sg)) + '</title>\n');` |
| src/render/svg-graph.ts:164 | text | agnameof: message, label, title, prefix test or json/svg text | `const name = agNameOf(g);` |
| src/render/svg-graph.ts:379 | text | agnameof: message, label, title, prefix test or json/svg text | `const name = agNameOf(g);` |
| src/render/svg-helpers.ts:194 | text | agnameof: message, label, title, prefix test or json/svg text | `job.write('<title>' + escapeXmlTitle(agNameOf(n)) + '</title>\n');` |

