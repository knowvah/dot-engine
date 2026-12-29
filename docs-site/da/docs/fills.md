---
description: Udfyld en knude, et cluster eller baggrunden
sourceHash: a4c3d8e6f557b325dbd1f720c48f679d1db8a7566630fd6aac1c1eb17b889e03
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Udfyldninger og farveovergange

En form udfyldes kun, hvis du beder om det med `style=filled`. Det er den sædvanlige grund
til, at en `fillcolor` ikke vises.

```dot sample
digraph {
  node [style=filled, fillcolor=gold]
  a -> b
  b [fillcolor="white:orange"]
}
```

## fillcolor {#fillcolor}

<KeywordFacts ids="attribute:fillcolor type:colorList" />

[Farven](./colors) inde i en form, eller en liste af farver til en
[farveovergang](#gradient), [striber](#striped) eller [udsnit](#wedged). På en kant er det
pilens farve.

```dot sample
digraph {
  a [style=filled, fillcolor=lightblue]
  a -> b [fillcolor=red]
}
```

## filled og unfilled {#filled}

<KeywordFacts ids="style:filled style:unfilled" />

`filled` maler det indre med `fillcolor`. Hvis der ikke er nogen, tager den `color`, og hvis
der heller ikke er nogen `color`, lysegrå.

`unfilled` er standarden. Den kan ikke tage et `filled` i den samme liste tilbage.

```dot sample
graph {
  node [style=filled]
  a
  b [color=orange]
  c [style=unfilled]
}
```

## bgcolor {#bgcolor}

<KeywordFacts ids="attribute:bgcolor" />

Baggrunden for hele tegningen eller for et cluster. Den kræver ingen `style`.

```dot sample
digraph {
  bgcolor=lightyellow
  subgraph cluster_x {
    bgcolor=white
    a -> b
  }
}
```

For et cluster med `style=filled` gælder `fillcolor` i stedet.

## Farveovergange {#gradient}

<KeywordFacts ids="color:gradient" />

To farver med et `:` imellem. Den ene går over i den anden, fra venstre mod højre. En tredje
farve ignoreres, med en advarsel.

```dot sample
digraph {
  bgcolor="white:lightblue"
  a [style=filled,
     fillcolor="gold:orangered"]
}
```

## gradientangle {#gradientangle}

<KeywordFacts ids="attribute:gradientangle" />

Drejer farveovergangen, i grader mod uret. Med `90` går den fra bunden til toppen, med `270`
fra toppen til bunden.

```dot sample
graph {
  node [shape=box, style=filled,
        fillcolor="gold:orangered"]
  a [gradientangle=90]
  b [gradientangle=270]
}
```

## radial {#radial}

<KeywordFacts ids="style:radial" />

En farveovergang fra midten og udad. Den udfylder selv formen, så du behøver ikke `filled`.
På grafen er den til `bgcolor`.

```dot sample
graph {
  node [shape=circle, width=1]
  a [style=radial,
     fillcolor="white:steelblue"]
}
```

## Dele af forskellig størrelse {#weighted}

<KeywordFacts ids="color:weighted" />

Et tal efter en farve, med et `;`, siger, hvor stor dens del er, fra 0 til 1. Det, der er
tilbage, deles af farverne uden et tal.

I en farveovergang giver dette to dele med en skarp grænse. På en kant skærer det linjen i
stykker, det ene efter det andet:

```dot sample
digraph {
  rankdir=LR
  a [style=filled,
     fillcolor="gold;0.3:white"]
  a -> b [color="red;0.5:blue",
          penwidth=3]
}
```

## striped {#striped}

<KeywordFacts ids="style:striped" />

En stribe for hver farve. Kun for clustere og for knuder, der er rektangler. Andre former
udfyldes ikke, og der kommer en advarsel.

```dot sample
graph {
  a [shape=box, width=2, style=striped,
     fillcolor="red;0.2:white:gold"]
}
```

## wedged {#wedged}

<KeywordFacts ids="style:wedged" />

Et cirkeldiagram. Kun for knuder, der er cirkler eller ellipser.

```dot sample
graph {
  a [shape=circle, width=1, style=wedged,
     fillcolor="gold;0.6:skyblue:white"]
}
```

*Dele af denne side er bearbejdet efter
[Graphviz-dokumentationen](https://graphviz.org/docs/attr-types/colorList/), udgivet under
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
