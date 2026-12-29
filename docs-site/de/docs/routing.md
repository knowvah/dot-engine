---
description: Kanten gebogen, gerade oder mit rechten Winkeln zeichnen
sourceHash: 5d0c9e7f64d50fa4749b8320c50822ef4953bfeaa652f8019f368e8b79b2284e
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Kantenführung

Ein Attribut des Graphen entscheidet, wie alle Kanten verlaufen.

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

| Wert | Kanten |
|---|---|
| `true`, `spline` | Kurven, die um die Knoten herumführen |
| `polyline` | Gerade Stücke, die um die Knoten herumführen |
| `ortho` | Stücke, die nur nach oben, unten, links und rechts gehen |
| `line`, `false` | Eine gerade Linie, auch durch Knoten |
| `curved` | Eine Kurve, auch durch Knoten |
| `none`, `""` | Es werden keine Kanten gezeichnet |

dot beginnt mit `true`, die anderen Engines mit `line`. Das gewinnt eine Zeichnung von neato
durch `true`:

```dot sample engine=neato
digraph {
  splines=true
  node [pin=true]
  a [pos="0,0"]; b [pos="1.3,0"]
  c [pos="2.6,0"]
  a -> c
}
```

Gut zu wissen:

- **`ortho`** ignoriert [Ports](./ports) und macht keinen Platz für Labels: Benutzen Sie
  [`xlabel`](./label-position#xlabel) statt `label`.
- Außer in dot setzen Kurven um die Knoten voraus, dass sich die Knoten nicht überlappen.
- **`compound`** ist für fdp: Kanten, die auch um Cluster herumführen. In twopi wird ein Zyklus
  möglicherweise mit Kurven gezeichnet, wo Graphviz gerade Linien zeichnet.
- Bei einem Wert, den es nicht kennt, gibt es eine Warnung, und nichts ändert sich.

## radius {#radius}

<KeywordFacts ids="attribute:radius" />

Rundet die Ecken einer Kante, in Punkt (pt). Es wirkt nur mit `splines=ortho`.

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

[`style=rounded`](./line-styles#rounded) an einer Kante tut dasselbe, mit einem Radius von 12,
schreibt aber auch eine Warnung.
