---
description: Draw from left to right
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Direction

dot draws from top to bottom. For long names, or for steps in time, left to right
is often better.

```dot sample
digraph {
  rankdir=LR
  order -> pay -> send
}
```

## rankdir {#rankdir}

<KeywordFacts ids="attribute:rankdir type:rankdir" />

The first letter is where the drawing starts, and the second where it ends: `T` is
top, `B` bottom, `L` left and `R` right.

```dot sample
digraph {
  rankdir=BT
  worker -> team -> company
}
```

What to know:

- It is for the whole graph. In a cluster it does nothing.
- Write the letters large. Any other value counts as `TB`, without a warning.
- With `LR` and `RL`, the fields of a [record](./records) go from top to bottom
  instead of from left to right.
- The width and height of a node stay as they are, and so do the
  [sides](./ports) `n`, `e`, `s` and `w`.
- [`nodesep`](./spacing#nodesep) is always the space between nodes of the same rank,
  and [`ranksep`](./spacing#ranksep) that between the ranks.
