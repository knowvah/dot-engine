---
description: Navngi en farge
sourceHash: 9741cace843c1dd5cb9f140467d673bc24b2383278464cf3d87e81f9eb20f4c2
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Farger

Alle farger kan skrives på de samme måtene: med navn, som rødt, grønt og blått, eller som
fargetone, metning og lysstyrke.

```dot sample
digraph {
  node [penwidth=2]
  a [color=crimson]
  b [color="#2e8b57"]
  c [color="0.6 0.9 0.8"]
}
```

| For å fargelegge | Bruk |
|---|---|
| Linjer og piler | [`color`](#color) |
| Innsiden av en node eller en klynge | [`fillcolor`](./fills#fillcolor) |
| Bakgrunnen | [`bgcolor`](./fills#bgcolor) |
| Tekst | [`fontcolor`](./fonts#fontcolor) |

For en farge den ikke kjenner, bruker dot-engine svart og skriver en advarsel.

## color {#color}

<KeywordFacts ids="attribute:color type:color" />

Fargen på linjene: omrisset til en node eller en klynge, og linjen og pilen til en kant. Hvis
det ikke finnes `fillcolor`, tar en fylt form den også.

```dot sample
digraph {
  a [color=blue, fontcolor=blue]
  b [color=orange, style=filled]
  a -> b [color=red]
}
```

En kant kan ha [flere farger](./parallel-edges#parallel). For en node eller en klynge teller bare
den første i en liste.

## pencolor {#pencolor}

<KeywordFacts ids="attribute:pencolor" />

Omrisset til en klynge, hvis det skal ha en annen farge enn `color`. Den finnes fordi `color`
også fyller en klynge med `style=filled`.

```dot sample
digraph {
  subgraph cluster_x {
    style=filled; color=lightblue
    pencolor=navy
    a -> b
  }
}
```

## Rødt, grønt, blått {#rgb}

<KeywordFacts ids="color:rgb color:rgba" />

Som i CSS: `#` og to sifre hver for rødt, grønt og blått, fra `00` til `ff`. Kortformen `#f80`
virker også. To sifre til er dekkevnen: `80` er halvgjennomsiktig. På bakgrunnen til hele grafen
går dekkevnen tapt.

```dot sample
graph {
  node [style=filled]
  a [fillcolor="#ff8c00"]
  b [fillcolor="#ff8c0080"]
}
```

Bruk anførselstegn, fordi `#` ikke er tillatt i et navn uten dem.

## Fargetone, metning, lysstyrke {#hsv}

<KeywordFacts ids="color:hsv" />

Tre tall fra 0 til 1, med mellomrom eller kommaer mellom. Dette er praktisk når et program velger
fargene: endre bare det første tallet for å gå rundt regnbuen.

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

Ingen farge i det hele tatt: du ser det som ligger bak. `none` betyr det samme.

```dot sample
digraph {
  bgcolor=lightyellow
  a [color=transparent]
  a -> b
}
```

En graf har hvit bakgrunn. For å sette den på en side med en annen farge, bruk
`bgcolor=transparent`.

## Navn {#x11}

<KeywordFacts ids="color:x11 color:svg" />

Det finnes to lister med navn. Du får navnene fra **X11** med mindre du ber om andre; den har
nyanser med tall, som `gray50` og `blue3`. **SVG** har navnene fra CSS. Små og store bokstaver
er det samme, men mellomrom er ikke tillatt.

Skriv `/svg/` eller `/x11/` foran for å velge en liste. Fem navn står i begge, men med forskjellig
farge: `gray`, `grey`, `green`, `maroon` og `purple`.

```dot sample
graph {
  node [style=filled, fontcolor=white]
  "X11" [fillcolor="/x11/purple"]
  "SVG" [fillcolor="/svg/purple"]
}
```

Uten en liste foran skrives disse fem inn i SVG-en med navn, så en nettleser viser fargen fra CSS.
Slik er det i Graphviz også.

*Deler av denne siden er tilpasset fra
[Graphviz-dokumentasjonen](https://graphviz.org/docs/attr-types/color/), lisensiert
under [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
