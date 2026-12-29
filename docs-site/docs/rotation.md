---
description: Turn the whole drawing
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Rotation

Turns the finished drawing, with its text, by 90 degrees against the clock. This is
for paper: a wide drawing then fits on a page.

To have a graph run from left to right, with text that you can read, use
[`rankdir`](./direction) instead.

## rotate {#rotate}

<KeywordFacts ids="attribute:rotate" />

Only `90` does something. Any other number is ignored.

```dot sample
digraph {
  rotate=90
  start -> middle -> end
}
```

## landscape {#landscape}

<KeywordFacts ids="attribute:landscape" />

The same as `rotate=90`. So is `orientation=landscape` on the graph. One of them is
enough.

```dot sample
digraph {
  landscape=true
  start -> middle -> end
}
```
