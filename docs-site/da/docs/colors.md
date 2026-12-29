---
description: Angiv en farve
sourceHash: 9741cace843c1dd5cb9f140467d673bc24b2383278464cf3d87e81f9eb20f4c2
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Farver

Alle farver kan skrives på de samme måder: ved navn, som rød, grøn og blå, eller som
farvetone, mætning og lysstyrke.

```dot sample
digraph {
  node [penwidth=2]
  a [color=crimson]
  b [color="#2e8b57"]
  c [color="0.6 0.9 0.8"]
}
```

| For at farve | Brug |
|---|---|
| Linjer og pile | [`color`](#color) |
| Det indre af en knude eller et cluster | [`fillcolor`](./fills#fillcolor) |
| Baggrunden | [`bgcolor`](./fills#bgcolor) |
| Tekst | [`fontcolor`](./fonts#fontcolor) |

For en farve, den ikke kender, bruger dot-engine sort og skriver en advarsel.

## color {#color}

<KeywordFacts ids="attribute:color type:color" />

Linjernes farve: omridset af en knude eller et cluster, og linjen og pilen på en kant. Hvis
der ikke er nogen `fillcolor`, får en udfyldt form den også.

```dot sample
digraph {
  a [color=blue, fontcolor=blue]
  b [color=orange, style=filled]
  a -> b [color=red]
}
```

En kant kan have [flere farver](./parallel-edges#parallel). For en knude eller et cluster
tæller kun den første i en liste.

## pencolor {#pencolor}

<KeywordFacts ids="attribute:pencolor" />

Omridset af et cluster, hvis det skal have en anden farve end `color`. Den findes, fordi
`color` også udfylder et cluster med `style=filled`.

```dot sample
digraph {
  subgraph cluster_x {
    style=filled; color=lightblue
    pencolor=navy
    a -> b
  }
}
```

## Rød, grøn, blå {#rgb}

<KeywordFacts ids="color:rgb color:rgba" />

Som i CSS: `#` og to cifre for hver af rød, grøn og blå, fra `00` til `ff`. Den korte form
`#f80` virker også. To cifre mere er opaciteten: `80` er halvgennemsigtig. På hele grafens
baggrund går opaciteten tabt.

```dot sample
graph {
  node [style=filled]
  a [fillcolor="#ff8c00"]
  b [fillcolor="#ff8c0080"]
}
```

Brug anførselstegn, fordi `#` ikke er tilladt i et navn uden dem.

## Farvetone, mætning, lysstyrke {#hsv}

<KeywordFacts ids="color:hsv" />

Tre tal fra 0 til 1, med mellemrum eller kommaer imellem. Det er praktisk, når et program
vælger farverne: ændr kun det første tal for at gå rundt i regnbuen.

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

Slet ingen farve: du ser, hvad der er bagved. `none` betyder det samme.

```dot sample
digraph {
  bgcolor=lightyellow
  a [color=transparent]
  a -> b
}
```

En graf har en hvid baggrund. Brug `bgcolor=transparent` for at sætte den på en side med en
anden farve.

## Navne {#x11}

<KeywordFacts ids="color:x11 color:svg" />

Der er to lister med navne. Du får navnene fra **X11**, medmindre du beder om andre; den har
nuancer med tal, såsom `gray50` og `blue3`. **SVG** har navnene fra CSS. Små og store
bogstaver er det samme, men mellemrum er ikke tilladt.

Skriv `/svg/` eller `/x11/` foran for at vælge en liste. Fem navne står i begge, men med en
anden farve: `gray`, `grey`, `green`, `maroon` og `purple`.

```dot sample
graph {
  node [style=filled, fontcolor=white]
  "X11" [fillcolor="/x11/purple"]
  "SVG" [fillcolor="/svg/purple"]
}
```

Uden en liste foran skrives disse fem ind i SVG’en ved navn, så en browser viser farven fra
CSS. Sådan er det også i Graphviz.

*Dele af denne side er bearbejdet efter
[Graphviz-dokumentationen](https://graphviz.org/docs/attr-types/color/), udgivet under
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
