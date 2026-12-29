---
description: Kanten gebogen, recht of met rechte hoeken tekenen
sourceHash: 33ea7057e50342a8dd0ab93099ab42938be282fe1624152f35899bf9f7803a3a
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Kantroutering

Eén attribuut van de graaf bepaalt hoe alle kanten lopen.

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

| Waarde | Kanten |
|---|---|
| `true`, `spline` | Krommen die om de knopen heen gaan |
| `polyline` | Rechte stukken die om de knopen heen gaan |
| `ortho` | Stukken die alleen omhoog, omlaag, naar links en naar rechts gaan |
| `line`, `false` | Eén rechte lijn, ook door knopen heen |
| `curved` | Eén kromme, ook door knopen heen |
| `none`, `""` | Er worden geen kanten getekend |

dot begint met `true`, de andere lay-out-engines met `line`. Dit is wat een tekening van
neato wint met `true`:

```dot sample engine=neato
digraph {
  splines=true
  node [pin=true]
  a [pos="0,0"]; b [pos="1.3,0"]
  c [pos="2.6,0"]
  a -> c
}
```

Goed om te weten:

- **`ortho`** negeert [poorten](./ports), en maakt geen ruimte voor labels: gebruik
  [`xlabel`](./label-position#xlabel) in plaats van `label`.
- Behalve in dot hebben krommen om de knopen heen knopen nodig die niet overlappen.
- **`compound`** is voor fdp: kanten die ook om clusters heen gaan.
- In twopi kunnen de kanten van een cykel krommen zijn waar Graphviz rechte lijnen tekent.
- Voor een waarde die het niet kent, komt er een waarschuwing, en verandert er niets.

## radius {#radius}

<KeywordFacts ids="attribute:radius" />

Rondt de hoeken van een kant af, in punten. Het werkt alleen met `splines=ortho`.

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

[`style=rounded`](./line-styles#rounded) op een kant doet hetzelfde, met een straal van 12,
maar schrijft ook een waarschuwing.
