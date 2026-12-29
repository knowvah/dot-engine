---
sourceHash: 122c28a86648d4e15d73bea3a89ebeb0371d4733b54af770b15c0460da2e9e14
description: Változtassa meg a betűtípust, a méretét és a színét
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Betűtípusok

A szöveg fekete, 14 pont magas és Times betűtípusú, amíg mást nem mond.

```dot sample
digraph {
  node [fontname=Helvetica, fontsize=12]
  a -> b
  b [fontcolor=red]
}
```

A gráf, a csúcsok és az élek egymástól külön állíthatók be. Ha mindenhol egy betűtípust akar
használni, állítsa be háromszor:

```dot sample
digraph {
  graph [fontname="Courier"]
  node [fontname="Courier"]
  edge [fontname="Courier"]
  label="all the same"
  a -> b [label="yes"]
}
```

Ha a címkének csak egy részét akarja megváltoztatni, lásd:
[HTML-szerű szöveg](./html-text#font).

## fontname {#fontname}

<KeywordFacts ids="attribute:fontname" />

Egy betűtípus neve. A betűtípus nem része a rajznak: aki megnézi, annak rendelkeznie kell vele,
különben másikat lát. Lista esetén tegyen vesszőket a nevek közé, mint a CSS-ben. Az első
meglévő kerül felhasználásra.

```dot sample
digraph {
  a [fontname="Helvetica"]
  b [fontname="Helvetica-Bold"]
  c [fontname="Georgia,serif"]
}
```

A kötőjel utáni `Bold`, `Italic` és `Oblique` azoknál a betűtípusoknál működik, amelyek minden
PostScript-nyomtatón megvannak: köztük a Times, a Helvetica és a Courier. Más betűtípusokhoz
használjon [HTML-szerű címkét](./html-text) `<B>` vagy `<I>` elemmel.

A csúcsok mérete az adott betűtípusú szöveg szélességéhez igazodik. Arról, hogyan méri ezt a
dot-engine, lásd: [Szövegmérés](/hu/guide/text-measurement).

## fontsize {#fontsize}

<KeywordFacts ids="attribute:fontsize" />

A méret pontban. A csúcsok vele együtt nőnek. Használjon legalább 1 értéket: a Graphviz a kisebb
számot 1-nek veszi, a dot-engine pedig még nem.

```dot sample
digraph {
  a [fontsize=10]
  b
  c [fontsize=28]
}
```

## fontcolor {#fontcolor}

<KeywordFacts ids="attribute:fontcolor" />

Csak a szöveg színe. Használjon nevet, például `blue`, vagy kódot, például `#3366cc`.

```dot sample
digraph {
  a [fontcolor=blue]
  b [fontcolor="#cc3300"]
}
```

Két érték itt másképp működik. A `none` fekete szöveget ad, ahol a Graphviz egyáltalán nem rajzol
szöveget. A színlista is fekete szöveget ad, figyelmeztetéssel.

## fontnames {#fontnames}

<KeywordFacts ids="attribute:fontnames" />

Hogyan íródik be az SVG-be három régi betűtípus neve: a Times, a Helvetica és a Courier. `svg`
értékkel a Helvetica `sans-Serif`, a Courier pedig `monospace` lesz. Enélkül, illetve `ps` vagy
`gd` értékkel a név megmarad, és egy általános név egészíti ki: `Helvetica,sans-Serif`. A többi
betűtípus nem változik.

```dot sample
digraph {
  fontnames=svg
  a [fontname="Helvetica"]
  b [fontname="Courier"]
}
```

Ritkán van rá szükség.

*Az oldal egyes részei a [Graphviz-dokumentáción](https://graphviz.org/docs/attrs/fontname/)
alapulnak, amelynek licence [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
