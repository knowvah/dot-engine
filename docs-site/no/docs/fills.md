---
description: Fyll en node, en klynge eller bakgrunnen
sourceHash: a4c3d8e6f557b325dbd1f720c48f679d1db8a7566630fd6aac1c1eb17b889e03
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Fyll og fargeoverganger

En form fylles bare hvis du ber om det med `style=filled`. Dette er den vanlige grunnen til at en
`fillcolor` ikke vises.

```dot sample
digraph {
  node [style=filled, fillcolor=gold]
  a -> b
  b [fillcolor="white:orange"]
}
```

## fillcolor {#fillcolor}

<KeywordFacts ids="attribute:fillcolor type:colorList" />

[Fargen](./colors) inni en form, eller en liste med farger til en
[fargeovergang](#gradient), [striper](#striped) eller [sektorer](#wedged). På en kant er det
fargen på pilen.

```dot sample
digraph {
  a [style=filled, fillcolor=lightblue]
  a -> b [fillcolor=red]
}
```

## filled og unfilled {#filled}

<KeywordFacts ids="style:filled style:unfilled" />

`filled` maler innsiden med `fillcolor`. Hvis det ikke finnes noen, tar den `color`, og hvis det
heller ikke finnes `color`, lys grå.

`unfilled` er standardverdien. Den kan ikke ta tilbake en `filled` i den samme listen.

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

Bakgrunnen til hele tegningen, eller til en klynge. Den trenger ingen `style`.

```dot sample
digraph {
  bgcolor=lightyellow
  subgraph cluster_x {
    bgcolor=white
    a -> b
  }
}
```

For en klynge med `style=filled` gjelder `fillcolor` i stedet.

## Fargeoverganger {#gradient}

<KeywordFacts ids="color:gradient" />

To farger med `:` mellom. Den ene går over i den andre, fra venstre mot høyre. En tredje farge
ignoreres, med en advarsel.

```dot sample
digraph {
  bgcolor="white:lightblue"
  a [style=filled,
     fillcolor="gold:orangered"]
}
```

## gradientangle {#gradientangle}

<KeywordFacts ids="attribute:gradientangle" />

Dreier fargeovergangen, i grader mot klokken. Med `90` går den fra bunnen til toppen, med `270`
fra toppen til bunnen.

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

En fargeovergang fra midten og utover. Den fyller formen selv, så du trenger ikke `filled`. På
grafen er den for `bgcolor`.

```dot sample
graph {
  node [shape=circle, width=1]
  a [style=radial,
     fillcolor="white:steelblue"]
}
```

## Deler av forskjellig størrelse {#weighted}

<KeywordFacts ids="color:weighted" />

Et tall etter en farge, med `;`, sier hvor stor delen dens er, fra 0 til 1. Det som er igjen,
deles av fargene uten tall.

I en fargeovergang gir dette to deler med en skarp grense. På en kant deler det linjen i stykker,
ett etter det andre:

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

Én stripe for hver farge. Bare for klynger og for noder som er rektangler. Andre former fylles
ikke, og det kommer en advarsel.

```dot sample
graph {
  a [shape=box, width=2, style=striped,
     fillcolor="red;0.2:white:gold"]
}
```

## wedged {#wedged}

<KeywordFacts ids="style:wedged" />

Et kakediagram. Bare for noder som er sirkler eller ellipser.

```dot sample
graph {
  a [shape=circle, width=1, style=wedged,
     fillcolor="gold;0.6:skyblue:white"]
}
```

*Deler av denne siden er tilpasset fra
[Graphviz-dokumentasjonen](https://graphviz.org/docs/attr-types/colorList/), lisensiert
under [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
