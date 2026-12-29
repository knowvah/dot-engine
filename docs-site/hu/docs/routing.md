---
description: Rajzoljon görbe, egyenes vagy derékszögű éleket
sourceHash: 5d0c9e7f64d50fa4749b8320c50822ef4953bfeaa652f8019f368e8b79b2284e
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Élvezetés

A gráf egyetlen attribútuma dönti el, hogyan futnak az élek.

```dot sample
digraph {
  splines=ortho
  node [shape=box]
  a -> b -> c
  a -> c -> d
}
```

## splines {#splines}

<KeywordFacts ids="attribute:splines type:splineType" />

| Érték | Élek |
|---|---|
| `true`, `spline` | A csúcsokat megkerülő görbék |
| `polyline` | A csúcsokat megkerülő egyenes szakaszok |
| `ortho` | Csak fel, le, balra és jobbra haladó szakaszok |
| `line`, `false` | Egyetlen egyenes vonal, a csúcsokon át is |
| `curved` | Egyetlen görbe, a csúcsokon át is |
| `none`, `""` | Nem rajzolódnak ki élek |

A dot a `true`, a többi motor a `line` értékkel indul. Ennyit nyer egy neato rajz a `true`
értékkel:

```dot sample engine=neato
digraph {
  splines=true
  node [pin=true]
  a [pos="0,0"]; b [pos="1.3,0"]
  c [pos="2.6,0"]
  a -> c
}
```

Jó tudni:

- Az **`ortho`** figyelmen kívül hagyja a [portokat](./ports), és nem hagy helyet a
  címkéknek: a `label` helyett használja az [`xlabel`](./label-position#xlabel)
  attribútumot.
- A dot kivételével a csúcsokat megkerülő görbékhez olyan csúcsok kellenek, amelyek nem fedik
  át egymást.
- A **`compound`** az fdp motorhoz való: a klasztereket is megkerülő élek. A twopi motorban
  egy gráfbeli kör görbékkel rajzolódhat ki ott, ahol a Graphviz egyenes vonalakat rajzol.
- Ismeretlen értéknél figyelmeztetés jelenik meg, és semmi sem változik.

## radius {#radius}

<KeywordFacts ids="attribute:radius" />

Lekerekíti egy él sarkait, pontban. Csak `splines=ortho` esetén működik.

```dot sample
digraph {
  splines=ortho
  node [shape=box]
  edge [radius=12]
  a -> b
  a -> c
  a -> d
}
```

Az élen a [`style=rounded`](./line-styles#rounded) ugyanezt teszi, 12-es sugárral, de
figyelmeztetést is kiír.
