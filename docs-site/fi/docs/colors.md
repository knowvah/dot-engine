---
sourceHash: 9741cace843c1dd5cb9f140467d673bc24b2383278464cf3d87e81f9eb20f4c2
description: Nimeä väri
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Värit

Jokaisen värin voi kirjoittaa samoilla tavoilla: nimellä, punaisena, vihreänä ja sinisenä tai
sävynä, kylläisyytenä ja kirkkautena.

```dot sample
digraph {
  node [penwidth=2]
  a [color=crimson]
  b [color="#2e8b57"]
  c [color="0.6 0.9 0.8"]
}
```

| Väritettävä | Käytä |
|---|---|
| Viivat ja nuolet | [`color`](#color) |
| Solmun tai klusterin sisus | [`fillcolor`](./fills#fillcolor) |
| Tausta | [`bgcolor`](./fills#bgcolor) |
| Teksti | [`fontcolor`](./fonts#fontcolor) |

Värille, jota se ei tunne, dot-engine käyttää mustaa ja kirjoittaa varoituksen.

## color {#color}

<KeywordFacts ids="attribute:color type:color" />

Viivojen väri: solmun tai klusterin ääriviiva sekä kaaren viiva ja nuoli. Jos `fillcolor`
puuttuu, myös täytetty muoto ottaa sen.

```dot sample
digraph {
  a [color=blue, fontcolor=blue]
  b [color=orange, style=filled]
  a -> b [color=red]
}
```

Kaarella voi olla [useita värejä](./parallel-edges#parallel). Solmulla tai klusterilla vain
luettelon ensimmäinen lasketaan.

## pencolor {#pencolor}

<KeywordFacts ids="attribute:pencolor" />

Klusterin ääriviiva, jos sen täytyy olla eri värinen kuin `color`. Se on olemassa, koska
`color` myös täyttää klusterin, jolla on `style=filled`.

```dot sample
digraph {
  subgraph cluster_x {
    style=filled; color=lightblue
    pencolor=navy
    a -> b
  }
}
```

## Punainen, vihreä, sininen {#rgb}

<KeywordFacts ids="color:rgb color:rgba" />

Kuten CSS:ssä: `#` ja kaksi numeroa kullekin, punaiselle, vihreälle ja siniselle, välillä
`00`–`ff`. Myös lyhyt muoto `#f80` toimii. Kaksi lisänumeroa ovat peittävyys: `80` on
puoliläpinäkyvä. Koko graafin taustassa peittävyys häviää.

```dot sample
graph {
  node [style=filled]
  a [fillcolor="#ff8c00"]
  b [fillcolor="#ff8c0080"]
}
```

Käytä lainausmerkkejä, koska `#` ei ole sallittu nimessä ilman niitä.

## Sävy, kylläisyys, kirkkaus {#hsv}

<KeywordFacts ids="color:hsv" />

Kolme lukua välillä 0–1, välilyönnit tai pilkut välissä. Tämä on kätevää, kun ohjelma
valitsee värit: muuta vain ensimmäistä lukua, niin kierrät sateenkaaren.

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

Ei väriä lainkaan: näet sen, mikä on takana. `none` tarkoittaa samaa.

```dot sample
digraph {
  bgcolor=lightyellow
  a [color=transparent]
  a -> b
}
```

Graafilla on valkoinen tausta. Jos haluat sijoittaa sen toisen väriselle sivulle, käytä
`bgcolor=transparent`.

## Nimet {#x11}

<KeywordFacts ids="color:x11 color:svg" />

Nimiluetteloita on kaksi. Saat **X11**:n nimet, ellet pyydä muita; siinä on numeroituja
sävyjä, kuten `gray50` ja `blue3`. **SVG**:ssä on CSS:n nimet. Pienet ja isot kirjaimet ovat
samoja, mutta välilyönnit eivät ole sallittuja.

Valitse luettelo kirjoittamalla eteen `/svg/` tai `/x11/`. Viisi nimeä on molemmissa, mutta eri
värisinä: `gray`, `grey`, `green`, `maroon` ja `purple`.

```dot sample
graph {
  node [style=filled, fontcolor=white]
  "X11" [fillcolor="/x11/purple"]
  "SVG" [fillcolor="/svg/purple"]
}
```

Ilman luetteloa edessä nämä viisi kirjoitetaan SVG:hen nimellä, joten selain näyttää CSS:n
värin. Näin on myös Graphvizissä.

*Osia tästä sivusta on mukailtu
[Graphviz-dokumentaatiosta](https://graphviz.org/docs/attr-types/color/), jonka lisenssi on
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
