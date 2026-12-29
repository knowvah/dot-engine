---
sourceHash: 168f62b1c62001f0da57439d232d8ad423e3358596bd2e87415a391329599f1e
description: Kérje le szövegként a pozíciókat és a rajzolási lépéseket
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Adatformátumok

Az SVG mellett a dot-engine más programoknak szánt formátumokat is ír. Arról, hogyan
választhat közülük kódból, a [Renderelés más formátumokba](/hu/guide/render-formats) oldal szól.
JavaScriptben ritkán van rájuk szükség: a [`getLayout`](/hu/guide/geometry) objektumként adja meg
a pozíciókat.

Az ezen az oldalon szereplő példák ennek a gráfnak a kimenetei:

```dot sample
digraph {
  a -> b
}
```

## dot {#dot}

<KeywordFacts ids="format:dot" />

Maga a gráf, a pozíciókkal és a méretekkel kiegészítve. A [`nop`](./positions#nop) motorral újra
kirajzolhatja. Arról, mit jelentenek a hozzáadott attribútumok, a
[Mit ír ki az elrendezés](./results) oldal szól.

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

Ugyanaz, mint a `dot`, az egyes elemek megrajzolásának lépéseivel, olyan programoknak, amelyek
maguk rajzolnak. Az [Egyéni renderelés xdot rajzolási műveletekkel](/hu/guide/xdot-drawops) oldal
megmutatja, hogyan kell olvasni őket, a [Rajzolás a háttérbe](./background#type-xdot) pedig azt,
mit jelentenek a betűk.

```dot sample
digraph {
  a [style=filled]
  a -> b
}
```

## xdotversion {#xdotversion}

<KeywordFacts ids="attribute:xdotversion" />

Egy régebbi, `xdot` formátumot olvasó programhoz. `1.2` értékkel például a színátmenetek
egyszerű színekként íródnak ki.

```dot sample
digraph {
  xdotversion=1.2
  a [style=filled,
     fillcolor="gold:orangered"]
}
```

## json és json0 {#json}

<KeywordFacts ids="format:json format:json0" />

Ugyanaz a tartalom JSON formátumban. A `json` tartalmazza az `xdot` rajzolási lépéseit, a
`json0` elhagyja őket. A benne szereplő nevek más sorrendben lehetnek, mint a Graphvizben.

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

## plain és plain-ext {#plain}

<KeywordFacts ids="format:plain format:plain-ext" />

Minden elemhez egy sor, egy kis szkripttel könnyen olvasható. A számok hüvelykben vannak. A
`plain-ext` az élek [portjait](./ports) is megadja.

```
graph 1 0.75 1.5
node a 0.375 1.25 0.75 0.5 a solid ellipse black lightgrey
node b 0.375 0.25 0.75 0.5 b solid ellipse black lightgrey
edge a b 4 0.375 0.99579 0.375 0.89454 0.375 0.77398 0.375 0.66022 solid black
stop
```

A sorok a következők:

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

Hol töri meg a `dot` és az `xdot` kimenet a hosszú szövegeket, karakterben. A `0` azt jelenti,
hogy sosem töri meg. A többi, 60 alatti szám figyelmen kívül marad.

```dot sample
digraph {
  linelength=60
  a [label="a long text"]
}
```

*Az oldal egyes részei a [Graphviz-dokumentáción](https://graphviz.org/docs/outputs/plain/)
alapulnak, amelynek licence [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
