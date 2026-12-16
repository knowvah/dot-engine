# Build a graph in code

`createGraph` constructs an in-memory graph without writing DOT source. Use it
when the graph structure comes from your application's data model rather than a
static DOT string.

## Basic usage

```ts
import { createGraph, render } from '@knowvah/dot-engine';

const b = createGraph({ directed: true });

const a = b.addNode('a', { shape: 'box', label: 'Start' });
const c = b.addNode('c', { label: 'End' });

b.addEdge(a, c, { label: 'goes to' });
// Nodes can also be referenced by name string:
b.addEdge('a', 'c', { style: 'dashed' });

const svg = render(b.graph, 'svg');
```

`createGraph` returns a `GvGraphBuilder`. Its `.graph` property is the opaque
`Graph` object accepted by `render`, `getLayout`, and `getDrawOps`.

## Options

```ts
createGraph(opts?: {
  directed?: boolean;  // default true
  strict?:   boolean;  // default false — strict graph forbids multi-edges
  name?:     string;   // graph name, default ''
}): GvGraphBuilder
```

## Builder methods

| Method | Description |
|---|---|
| `addNode(name, attrs?)` | Add a node; returns a `GvNode` handle |
| `addEdge(tail, head, attrs?)` | Add an edge; `tail`/`head` can be a `GvNode` handle or a name string |
| `addSubgraph(name, attrs?)` | Add a named subgraph; returns a nested `GvGraphBuilder` |
| `setAttr(k, v)` | Set a graph-level attribute |
| `getAttr(k)` | Read a graph-level attribute |
| `.graph` | The underlying `Graph` (opaque handle for layout/render) |

## Attributes

Pass DOT attribute key/value pairs as plain objects:

```ts
b.addNode('server', { shape: 'cylinder', fillcolor: '#d0e8ff', style: 'filled' });
b.setAttr('rankdir', 'LR');
```

Any valid DOT attribute is accepted; @knowvah/dot-engine passes them through to the
layout engine unchanged.

### HTML-string values

`node.setHtmlAttr('label', '<b>bold</b>')` sets an HTML-string value, as
`label=<<b>bold</b>>` does in DOT text. `getAttr` reports such a value as
U+0001 followed by its markup: `node.getAttr('label')` is
`'\u0001<b>bold</b>'`. The prefix only reports the flag: it is not how the
value is stored, and a string that holds U+0001 is plain text everywhere else.
So `setAttr(k, getAttr(k))` on an HTML-string value sets the plain text
`\u0001<b>bold</b>`; use `setHtmlAttr` to copy an HTML string. A plain value
that begins with U+0001 reads the same through `getAttr`; to tell the two
apart, read the graph with `readGraph`, whose `AttributeView.html` is true only
for an HTML string.

## Subgraphs

`addSubgraph` returns a builder scoped to the subgraph. Nodes added to a
subgraph are also members of the root graph:

```ts
const b = createGraph({ directed: true, name: 'pipeline' });

const cluster = b.addSubgraph('cluster_build', { label: 'CI', style: 'filled' });
cluster.addNode('compile');
cluster.addNode('test');
cluster.addEdge('compile', 'test');

b.addNode('deploy');
b.addEdge('test', 'deploy');

const svg = render(b.graph, 'svg');
```

A new subgraph starts with the graph attributes its parent holds at that
moment, as graphviz's `agsubg` copies them. A cluster added under a root with a
`label` shows that label too. Give the cluster `label: ''`, or any other value,
to stop that. `getAttr` on the subgraph returns the inherited value.

Setting an attribute on the parent later does not change the subgraphs that
already exist. A subgraph made after the change sees the new value:

```ts
const root = createGraph({ directed: true, name: 'G' });
root.setAttr('label', 'R1');
const a = root.addSubgraph('cluster_a');
a.getAttr('label');        // 'R1'

root.setAttr('label', 'R2');
a.getAttr('label');        // still 'R1'
const b = a.addSubgraph('cluster_b');
b.getAttr('label');        // 'R2'

a.setAttr('label', 'A');
a.addSubgraph('cluster_c').getAttr('label'); // 'A'
```

A graph built this way draws as the same graph written as DOT text draws, and
that matches graphviz for the cases the tests pin. One known difference
affects both: with `newrank=true`, the `-Tdot` output can list a fill node
inside its cluster where graphviz does not; the svg matches.

## Compared with `parse`

```ts
import { createGraph, parse, render } from '@knowvah/dot-engine';

// DOT string — convenient for static graphs
const g = parse('digraph { a -> b }');
const svg = render(g, 'svg');

// Builder — convenient when graph structure comes from code
const b = createGraph();
b.addEdge('a', 'b');
const svg2 = render(b.graph, 'svg');
```

Both `parse` and `createGraph` produce a `Graph` that can be passed to
`render`, `getLayout`, and `getDrawOps` identically.
