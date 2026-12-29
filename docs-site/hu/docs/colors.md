---
description: Nevezzen meg egy színt
sourceHash: 9741cace843c1dd5cb9f140467d673bc24b2383278464cf3d87e81f9eb20f4c2
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Színek

Minden szín ugyanazokkal a módokkal írható le: névvel, vörösként, zöldként és kékként, vagy
színárnyalatként, telítettségként és fényerőként.

```dot sample
digraph {
  node [penwidth=2]
  a [color=crimson]
  b [color="#2e8b57"]
  c [color="0.6 0.9 0.8"]
}
```

| Amit színezni akar | Használja |
|---|---|
| Vonalak és nyilak | [`color`](#color) |
| Egy csúcs vagy klaszter belseje | [`fillcolor`](./fills#fillcolor) |
| A háttér | [`bgcolor`](./fills#bgcolor) |
| Szöveg | [`fontcolor`](./fonts#fontcolor) |

Ismeretlen színnél a dot-engine feketét használ, és figyelmeztetést ír ki.

## color {#color}

<KeywordFacts ids="attribute:color type:color" />

A vonalak színe: egy csúcs vagy klaszter körvonala, valamint egy él vonala és nyila. Ha nincs
`fillcolor`, a kitöltött alakzat is ezt kapja.

```dot sample
digraph {
  a [color=blue, fontcolor=blue]
  b [color=orange, style=filled]
  a -> b [color=red]
}
```

Egy élnek [több színe](./parallel-edges#parallel) is lehet. Csúcsnál vagy klaszternél a
listából csak az első számít.

## pencolor {#pencolor}

<KeywordFacts ids="attribute:pencolor" />

Egy klaszter körvonala, ha más színűnek kell lennie, mint a `color`. Azért van, mert
`style=filled` esetén a `color` a klasztert is kitölti.

```dot sample
digraph {
  subgraph cluster_x {
    style=filled; color=lightblue
    pencolor=navy
    a -> b
  }
}
```

## Vörös, zöld, kék {#rgb}

<KeywordFacts ids="color:rgb color:rgba" />

Mint a CSS-ben: `#`, majd két-két számjegy a vöröshöz, a zöldhöz és a kékhez, `00`-tól
`ff`-ig. A rövid `#f80` alak is működik. További két számjegy az átlátszatlanság: a `80`
félig átlátszó. Az egész gráf hátterén az átlátszatlanság elvész.

```dot sample
graph {
  node [style=filled]
  a [fillcolor="#ff8c00"]
  b [fillcolor="#ff8c0080"]
}
```

Használjon idézőjelet, mert a `#` anélkül nem megengedett egy névben.

## Színárnyalat, telítettség, fényerő {#hsv}

<KeywordFacts ids="color:hsv" />

Három szám 0-tól 1-ig, köztük szóközzel vagy vesszővel. Ez akkor hasznos, ha a színeket egy
program választja: csak az első számot változtassa, hogy körbejárja a szivárványt.

```dot sample
graph {
  node [style=filled]
  a [fillcolor="0.0 0.4 1"]
  b [fillcolor="0.3 0.4 1"]
  c [fillcolor="0.6 0.4 1"]
}
```

## transparent {#transparent}

<KeywordFacts ids="color:transparent" />

Semmilyen szín: azt látja, ami mögötte van. A `none` ugyanazt jelenti.

```dot sample
digraph {
  bgcolor=lightyellow
  a [color=transparent]
  a -> b
}
```

Egy gráfnak fehér háttere van. Ha más színű oldalra teszi, használja a `bgcolor=transparent`
beállítást.

## Nevek {#x11}

<KeywordFacts ids="color:x11 color:svg" />

Két névlista van. Az **X11** neveit kapja, hacsak nem kér másikat; ebben számozott
árnyalatok vannak, például `gray50` és `blue3`. Az **SVG** a CSS neveit tartalmazza. A kis- és
nagybetűk egyformák, de szóköz nem megengedett.

Írjon `/svg/` vagy `/x11/` előtagot a lista kiválasztásához. Öt név mindkettőben megvan, de
más színnel: `gray`, `grey`, `green`, `maroon` és `purple`.

```dot sample
graph {
  node [style=filled, fontcolor=white]
  "X11" [fillcolor="/x11/purple"]
  "SVG" [fillcolor="/svg/purple"]
}
```

Ha nincs előttük lista, ez az öt név szerint kerül az SVG-be, ezért a böngésző a CSS színét
mutatja. Ez a Graphvizben is így van.

*Az oldal egyes részei a
[Graphviz-dokumentáción](https://graphviz.org/docs/attr-types/color/) alapulnak,
amelynek licence [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
