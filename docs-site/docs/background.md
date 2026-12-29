---
description: Draw your own shapes behind the graph
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Drawing on the background

You can draw lines and shapes behind the graph, with commands in the language that
the output format `xdot` uses.

```dot sample
digraph {
  _background="C 9 -lightblue
    P 4 0 0 62 0 62 54 0 54"
  a -> b
}
```

## _background {#_background}

<KeywordFacts ids="attribute:_background" />

It is on the graph only. The positions are those of the finished layout, in points,
with `0 0` at the bottom left. So you have to know where the nodes are: run the
layout first and [read them from the output](./results).

The drawing does not grow for the shapes. What sticks out is cut off.

```dot sample
digraph {
  _background="c 3 -red
    L 2 0 54 62 54"
  a -> b
}
```

If there is a mistake in the commands, nothing is drawn, and there is a warning.

## The commands {#type-xdot}

<KeywordFacts ids="type:xdot" />

| Command | Draws |
|---|---|
| `E x y w h`, `e x y w h` | An ellipse around `x y`; `w` is half its width and `h` half its height; `E` is filled |
| `P n …`, `p n …` | A polygon with `n` corners, each an `x` and a `y`; `P` is filled |
| `L n …` | A line through `n` points |
| `b n …`, `B n …` | A curve with `n` control points; `b` is filled |
| `C n -…` | Sets the colour for filling |
| `c n -…` | Sets the colour for lines |
| `S n -…` | Sets the [style](./line-styles#style) of lines |

For the last three, `n` is the number of letters after the `-`.

```dot sample
digraph {
  _background="C 4 -gold
    E 27 18 34 22
    S 6 -dashed c 4 -blue
    e 27 90 34 22"
  a -> b
}
```

Text, the command `T`, is not drawn. This is so in Graphviz too.

*Parts of this page are adapted from the
[Graphviz documentation](https://graphviz.org/docs/outputs/canon/#xdot), licensed
under the [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
