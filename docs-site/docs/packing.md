---
description: Arrange the parts of a graph that is not connected
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Packing separate parts

A graph can have parts that no edge connects. dot puts them side by side. The other
engines lay out each part by itself and then push them together.

## pack {#pack}

<KeywordFacts ids="attribute:pack" />

With `true`, dot packs the parts too. A number is the room around each part, in
points, and turns packing on as well.

```dot sample
digraph {
  pack=true
  a -> b -> c
  d -> e; f -> g; h; i
}
```

## packmode {#packmode}

<KeywordFacts ids="attribute:packmode type:packMode" />

How the parts are put together. In dot it turns packing on, too.

- **`node`** fits the shapes of the parts into each other.
- **`clust`** also keeps clusters whole.
- **`graph`** treats each part as a rectangle.
- **`array`** puts the parts in a table.

Write `"node"` and `"graph"` in quotes, because these two are keywords.

```dot sample
digraph {
  packmode=array_3
  a -> b
  c; d -> e; f; g
}
```

After `array_` you can write letters and then a number:

| Sign | Meaning |
|---|---|
| a number | So many columns, or rows with `c` |
| `c` | Fill the table column by column |
| `t`, `b` | Line up at the top or the bottom of a row |
| `l`, `r` | Line up at the left or the right of a column |
| `u` | Use the order of `sortv` |
| `i` | Keep the order of the input |

## sortv {#sortv}

<KeywordFacts ids="attribute:sortv" />

The place in the table, for `packmode=array_u`. Smaller numbers come first. In osage,
write it on the nodes and clusters.

```dot sample engine=osage
graph {
  packmode=array_u3
  gold [sortv=1]
  bronze [sortv=3]
  silver [sortv=2]
}
```

*Parts of this page are adapted from the
[Graphviz documentation](https://graphviz.org/docs/attr-types/packMode/), licensed
under the [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
