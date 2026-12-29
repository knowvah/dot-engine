---
description: Ange en färg
sourceHash: 9741cace843c1dd5cb9f140467d673bc24b2383278464cf3d87e81f9eb20f4c2
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Färger

Alla färger kan skrivas på samma sätt: med namn, som rött, grönt och blått, eller som nyans,
mättnad och ljusstyrka.

```dot sample
digraph {
  node [penwidth=2]
  a [color=crimson]
  b [color="#2e8b57"]
  c [color="0.6 0.9 0.8"]
}
```

| För att färga | Använd |
|---|---|
| Linjer och pilar | [`color`](#color) |
| Insidan av en nod eller ett kluster | [`fillcolor`](./fills#fillcolor) |
| Bakgrunden | [`bgcolor`](./fills#bgcolor) |
| Text | [`fontcolor`](./fonts#fontcolor) |

För en färg som den inte känner till använder dot-engine svart och skriver en varning.

## color {#color}

<KeywordFacts ids="attribute:color type:color" />

Linjernas färg: konturen på en nod eller ett kluster, och linjen och pilen på en kant. Om det
inte finns något `fillcolor` tar en fylld form den också.

```dot sample
digraph {
  a [color=blue, fontcolor=blue]
  b [color=orange, style=filled]
  a -> b [color=red]
}
```

En kant kan ha [flera färger](./parallel-edges#parallel). För en nod eller ett kluster räknas
bara den första i en lista.

## pencolor {#pencolor}

<KeywordFacts ids="attribute:pencolor" />

Konturen på ett kluster, om den ska ha en annan färg än `color`. Det finns eftersom `color`
också fyller ett kluster med `style=filled`.

```dot sample
digraph {
  subgraph cluster_x {
    style=filled; color=lightblue
    pencolor=navy
    a -> b
  }
}
```

## Rött, grönt, blått {#rgb}

<KeywordFacts ids="color:rgb color:rgba" />

Som i CSS: `#` och två siffror vardera för rött, grönt och blått, från `00` till `ff`. Den
korta formen `#f80` fungerar också. Två siffror till är opaciteten: `80` är halvgenomskinlig.
På hela grafens bakgrund går opaciteten förlorad.

```dot sample
graph {
  node [style=filled]
  a [fillcolor="#ff8c00"]
  b [fillcolor="#ff8c0080"]
}
```

Använd citattecken, eftersom `#` inte är tillåtet i ett namn utan dem.

## Nyans, mättnad, ljusstyrka {#hsv}

<KeywordFacts ids="color:hsv" />

Tre tal från 0 till 1, med mellanslag eller kommatecken mellan sig. Det här är praktiskt när
ett program väljer färgerna: ändra bara det första talet för att gå runt regnbågen.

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

Ingen färg alls: du ser det som finns bakom. `none` betyder detsamma.

```dot sample
digraph {
  bgcolor=lightyellow
  a [color=transparent]
  a -> b
}
```

En graf har vit bakgrund. För att lägga den på en sida med en annan färg, använd
`bgcolor=transparent`.

## Namn {#x11}

<KeywordFacts ids="color:x11 color:svg" />

Det finns två listor med namn. Du får namnen från **X11** om du inte ber om andra; den har
schatteringar med nummer, som `gray50` och `blue3`. **SVG** har namnen från CSS. Gemener och
versaler är detsamma, men mellanslag är inte tillåtna.

Skriv `/svg/` eller `/x11/` framför för att välja lista. Fem namn finns i båda, men med olika
färg: `gray`, `grey`, `green`, `maroon` och `purple`.

```dot sample
graph {
  node [style=filled, fontcolor=white]
  "X11" [fillcolor="/x11/purple"]
  "SVG" [fillcolor="/svg/purple"]
}
```

Utan en lista framför skrivs de här fem in i SVG-filen med namn, så en webbläsare visar färgen
från CSS. Så är det även i Graphviz.

*Delar av den här sidan bygger på
[Graphviz-dokumentationen](https://graphviz.org/docs/attr-types/color/), licensierad under
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
