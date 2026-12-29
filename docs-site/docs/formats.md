---
description: Get positions and drawing steps as text
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Data formats

Besides SVG, dot-engine writes formats for other programs. How to choose one in code
is on the page [Render to other formats](/guide/render-formats). In JavaScript, you
seldom need them: [`getLayout`](/guide/geometry) gives you the positions as an object.

The examples on this page are the output for this graph:

```dot sample
digraph {
  a -> b
}
```

## dot {#dot}

<KeywordFacts ids="format:dot" />

The graph itself, with the positions and sizes added. You can draw it again with the
engine [`nop`](./positions#nop). What the added attributes mean is on the page
[What the layout writes back](./results).

```dot
digraph {
	graph [bb="0,0,54,108"];
	node [label="\N"];
	a	[height=0.5,
		pos="27,90",
		width=0.75];
	b	[height=0.5,
		pos="27,18",
		width=0.75];
	a -> b	[pos="e,27,36.104 27,71.697 27,64.407 27,55.726 27,47.536"];
}
```

```dot sample
digraph {
  a -> b
  { rank=same; b; c }
}
```

## xdot {#xdot}

<KeywordFacts ids="format:xdot" />

The same as `dot`, with the steps to draw each element, for programs that draw
themselves. [Custom drawing](/guide/xdot-drawops) shows how to read them, and
[Drawing on the background](./background#type-xdot) what the letters mean.

```dot sample
digraph {
  a [style=filled]
  a -> b
}
```

## xdotversion {#xdotversion}

<KeywordFacts ids="attribute:xdotversion" />

For an older program that reads `xdot`. With `1.2`, for example, gradients are
written as plain colours.

```dot sample
digraph {
  xdotversion=1.2
  a [style=filled,
     fillcolor="gold:orangered"]
}
```

## json and json0 {#json}

<KeywordFacts ids="format:json format:json0" />

The same content as JSON. `json` has the drawing steps of `xdot`, `json0` leaves
them out. The names in it can be in another order than in Graphviz.

```json
{
  "name": "%1",
  "directed": true,
  "bb": "0,0,54,108",
  "objects": [ { "_gvid": 0, "name": "a", "pos": "27,90", … }, … ],
  "edges": [ { "_gvid": 0, "tail": 0, "head": 1, … } ]
}
```

```dot sample
digraph {
  a -> b [label=x]
}
```

## plain and plain-ext {#plain}

<KeywordFacts ids="format:plain format:plain-ext" />

One line for each element, easy to read with a small script. The numbers are inches.
`plain-ext` also gives the [ports](./ports) of the edges.

```
graph 1 0.75 1.5
node a 0.375 1.25 0.75 0.5 a solid ellipse black lightgrey
node b 0.375 0.25 0.75 0.5 b solid ellipse black lightgrey
edge a b 4 0.375 0.99579 0.375 0.89454 0.375 0.77398 0.375 0.66022 solid black
stop
```

The lines are:

- `graph` scale width height
- `node` name x y width height label style shape color fillcolor
- `edge` tail head n x₁ y₁ … xₙ yₙ [label x y] style color
- `stop`

```dot sample
digraph {
  a:e -> b:w
}
```

## linelength {#linelength}

<KeywordFacts ids="attribute:linelength" />

Where `dot` and `xdot` output breaks long texts, in characters. `0` means that it never
does. Other numbers below 60 are ignored.

```dot sample
digraph {
  linelength=60
  a [label="a long text"]
}
```

*Parts of this page are adapted from the
[Graphviz documentation](https://graphviz.org/docs/outputs/plain/), licensed
under the [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
