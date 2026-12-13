# Contract

The public surface. Change it only by stopping and asking.

```ts
export function readGraph(graph: Graph): GraphReader;

export interface GraphReader {
  readonly directed: boolean;
  readonly nodeCount: number;
  readonly edgeCount: number;
  nodes(): Iterable<NodeView>;
  edges(): Iterable<EdgeView>;
}

export interface NodeView {
  /** Position in `nodes()`, from 0. The node's identity within this reader. */
  readonly index: number;
  /** The name as text. Two nodes can share it; see `htmlName`. */
  readonly name: string;
  /** True if the name was written as `<...>`. */
  readonly htmlName: boolean;
  attributes(): Iterable<AttributeView>;
  /** The start of `pos`: y up, in points. Null if absent or malformed. */
  position(): { x: number; y: number } | null;
}

export interface EdgeView {
  /** Position in `edges()`, from 0: the order the edges were created. */
  readonly index: number;
  /** Node index of the tail. */
  readonly tail: number;
  /** Node index of the head. */
  readonly head: number;
  attributes(): Iterable<AttributeView>;
}

export interface AttributeView {
  readonly key: string;
  readonly value: string;
  /** True if the value was written as `<...>`. Show it as text, not as markup. */
  readonly html: boolean;
}
```

## Behavior

- **Arguments:** anything but a non-null object throws `TypeError` with code
  `ERR_INVALID_ARG_TYPE`, through `requireObject` in `src/api/edge-ops.ts`.
- **Order:** nodes and edges come in creation order. Attribute order is not promised.
- **Iterables can be used again:** each call to `nodes()`, `edges()` or `attributes()`
  starts from the beginning.
- **Views can be kept:** each step yields a new object, never a reused one.
- **Each key appears once per item.**
- **Node attributes:** the node's own value, else the default it was created under. Use
  `nodeAttr` from `src/common/attr-get.ts` for the value, so there is one rule. The keys
  are those in `node.attrs` plus those in `node.nodeDefaultsSnapshot`. A node made by the
  builder has no snapshot; use the live `nodeDefaults` that `nodeAttr` falls back to.
- **Edge attributes:** `edge.attrs` already holds the inherited defaults.
- **Cost:** one step per node, edge and attribute. Never call `outEdges()` or
  `inEdges()`: each one scans every edge.
- **Not valid UTF-8:** strings from `parse(Uint8Array)` can hold lone surrogates
  (ADR-0005). They pass through unchanged.

## Shape of the saved Graphviz output

`test/read-graph/expected.json`, written by T1 and read by T5:

```ts
interface Expected {
  graphviz: string; // '16.1.3'
  cases: {
    id: string;
    dot: string;
    directed: boolean;
    nodes: {
      name: string;
      htmlName: boolean;
      attributes: { key: string; value: string; html: boolean }[];
      /** From sscanf("%lf,%lf"); null unless both numbers were read. */
      position: { x: number; y: number } | null;
    }[];
    /** In AGSEQ order, which is creation order. */
    edges: {
      tail: number; // index into nodes
      head: number;
      attributes: { key: string; value: string; html: boolean }[];
    }[];
  }[];
}
```
