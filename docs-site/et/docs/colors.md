---
description: Nimetage värv
sourceHash: 9741cace843c1dd5cb9f140467d673bc24b2383278464cf3d87e81f9eb20f4c2
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Värvid

Iga värvi saab kirjutada samadel viisidel: nime järgi, punase, rohelise ja sinisena või
tooni, küllastuse ja heledusena.

```dot sample
digraph {
  node [penwidth=2]
  a [color=crimson]
  b [color="#2e8b57"]
  c [color="0.6 0.9 0.8"]
}
```

| Mida värvida | Kasutage |
|---|---|
| Jooni ja nooli | [`color`](#color) |
| Sõlme või klastri sisu | [`fillcolor`](./fills#fillcolor) |
| Tausta | [`bgcolor`](./fills#bgcolor) |
| Teksti | [`fontcolor`](./fonts#fontcolor) |

Värvi puhul, mida ta ei tunne, kasutab dot-engine musta ja kirjutab hoiatuse.

## color {#color}

<KeywordFacts ids="attribute:color type:color" />

Joonte värv: sõlme või klastri kontuur ning serva joon ja nool. Kui `fillcolor` puudub,
võtab täidetud kuju selle samuti.

```dot sample
digraph {
  a [color=blue, fontcolor=blue]
  b [color=orange, style=filled]
  a -> b [color=red]
}
```

Serval võib olla [mitu värvi](./parallel-edges#parallel). Sõlme või klastri puhul loeb
loendist ainult esimene.

## pencolor {#pencolor}

<KeywordFacts ids="attribute:pencolor" />

Klastri kontuur, kui see peab olema teist värvi kui `color`. See on olemas, sest `color`
täidab koos `style=filled` ka klastri.

```dot sample
digraph {
  subgraph cluster_x {
    style=filled; color=lightblue
    pencolor=navy
    a -> b
  }
}
```

## Punane, roheline, sinine {#rgb}

<KeywordFacts ids="color:rgb color:rgba" />

Nagu CSS-is: `#` ja kaks numbrit punase, rohelise ja sinise jaoks, `00` kuni `ff`. Toimib ka
lühivorm `#f80`. Veel kaks numbrit on läbipaistmatus: `80` on poolläbipaistev. Kogu graafi
taustal läheb läbipaistmatus kaotsi.

```dot sample
graph {
  node [style=filled]
  a [fillcolor="#ff8c00"]
  b [fillcolor="#ff8c0080"]
}
```

Kasutage jutumärke, sest `#` ei ole ilma nendeta nimes lubatud.

## Toon, küllastus, heledus {#hsv}

<KeywordFacts ids="color:hsv" />

Kolm arvu 0-st 1-ni, mille vahel on tühikud või komad. See on mugav, kui programm valib
värve: muutke ainult esimest arvu, et käia läbi vikerkaar.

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

Üldse mitte värvi: näete, mis on selle taga. `none` tähendab sama.

```dot sample
digraph {
  bgcolor=lightyellow
  a [color=transparent]
  a -> b
}
```

Graafil on valge taust. Et panna see teist värvi lehele, kasutage
`bgcolor=transparent`.

## Nimed {#x11}

<KeywordFacts ids="color:x11 color:svg" />

Nimede loendeid on kaks. Saate **X11** nimed, kui te ei küsi teisi; selles on numbritega
varjundid, nagu `gray50` ja `blue3`. **SVG**-s on CSS-i nimed. Väikesed ja suured tähed on
samad, kuid tühikud pole lubatud.

Loendi valimiseks kirjutage ette `/svg/` või `/x11/`. Viis nime on mõlemas, kuid teise
värviga: `gray`, `grey`, `green`, `maroon` ja `purple`.

```dot sample
graph {
  node [style=filled, fontcolor=white]
  "X11" [fillcolor="/x11/purple"]
  "SVG" [fillcolor="/svg/purple"]
}
```

Kui ees pole loendit, kirjutatakse need viis SVG-sse nime järgi, nii et brauser näitab CSS-i
värvi. Nii on see ka Graphvizis.

*Osa sellest lehest põhineb
[Graphvizi dokumentatsioonil](https://graphviz.org/docs/attr-types/color/), mis on avaldatud
litsentsi [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/) all.*
