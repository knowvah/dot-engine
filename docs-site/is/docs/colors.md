---
sourceHash: 9741cace843c1dd5cb9f140467d673bc24b2383278464cf3d87e81f9eb20f4c2
description: Nefndu lit
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Litir

Alla liti má skrifa á sömu vegu: með nafni, sem rautt, grænt og blátt, eða sem litblæ, mettun
og birtu.

```dot sample
digraph {
  node [penwidth=2]
  a [color=crimson]
  b [color="#2e8b57"]
  c [color="0.6 0.9 0.8"]
}
```

| Til að lita | Notaðu |
|---|---|
| Línur og örvar | [`color`](#color) |
| Innra svæði hnúts eða klasa | [`fillcolor`](./fills#fillcolor) |
| Bakgrunninn | [`bgcolor`](./fills#bgcolor) |
| Texta | [`fontcolor`](./fonts#fontcolor) |

Fyrir lit sem það þekkir ekki notar dot-engine svart og skrifar viðvörun.

## color {#color}

<KeywordFacts ids="attribute:color type:color" />

Litur línanna: útlína hnúts eða klasa, og lína og ör leggs. Ef ekkert `fillcolor` er til staðar
fær fyllt lögun hann líka.

```dot sample
digraph {
  a [color=blue, fontcolor=blue]
  b [color=orange, style=filled]
  a -> b [color=red]
}
```

Leggur getur haft [marga liti](./parallel-edges#parallel). Fyrir hnút eða klasa gildir aðeins sá
fyrsti í lista.

## pencolor {#pencolor}

<KeywordFacts ids="attribute:pencolor" />

Útlína klasa, ef hún á að hafa annan lit en `color`. Eigindin er til af því að `color` fyllir
líka klasa með `style=filled`.

```dot sample
digraph {
  subgraph cluster_x {
    style=filled; color=lightblue
    pencolor=navy
    a -> b
  }
}
```

## Rautt, grænt, blátt {#rgb}

<KeywordFacts ids="color:rgb color:rgba" />

Eins og í CSS: `#` og tveir tölustafir fyrir rautt, grænt og blátt hvert, frá `00` til `ff`.
Stutta formið `#f80` virkar líka. Tveir tölustafir til viðbótar eru ógegnsæið: `80` er
hálfgegnsær. Á bakgrunni alls grafsins glatast ógegnsæið.

```dot sample
graph {
  node [style=filled]
  a [fillcolor="#ff8c00"]
  b [fillcolor="#ff8c0080"]
}
```

Notaðu gæsalappir, því `#` er ekki leyft í nafni án þeirra.

## Litblær, mettun, birta {#hsv}

<KeywordFacts ids="color:hsv" />

Þrjár tölur frá 0 til 1, með bilum eða kommum á milli. Þetta er handhægt þegar forrit velur
litina: breyttu aðeins fyrstu tölunni til að fara hringinn um regnbogann.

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

Alls enginn litur: þú sérð það sem er á bak við. `none` merkir það sama.

```dot sample
digraph {
  bgcolor=lightyellow
  a [color=transparent]
  a -> b
}
```

Graf hefur hvítan bakgrunn. Til að setja það á síðu í öðrum lit skaltu nota
`bgcolor=transparent`.

## Nöfn {#x11}

<KeywordFacts ids="color:x11 color:svg" />

Til eru tveir listar af nöfnum. Þú færð nöfnin úr **X11** nema þú biðjir um önnur; þar eru
blæbrigði með tölum, eins og `gray50` og `blue3`. **SVG** hefur nöfnin úr CSS. Lágstafir og
hástafir eru eins, en bil eru ekki leyfð.

Skrifaðu `/svg/` eða `/x11/` framan við til að velja lista. Fimm nöfn eru í báðum, en með
öðrum lit: `gray`, `grey`, `green`, `maroon` og `purple`.

```dot sample
graph {
  node [style=filled, fontcolor=white]
  "X11" [fillcolor="/x11/purple"]
  "SVG" [fillcolor="/svg/purple"]
}
```

Án lista framan við eru þessi fimm skrifuð með nafni í SVG-myndina, svo vafri sýnir litinn úr
CSS. Þannig er það líka í Graphviz.

*Hlutar þessarar síðu eru lagaðir eftir
[skjölun Graphviz](https://graphviz.org/docs/attr-types/color/), með leyfi samkvæmt
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
