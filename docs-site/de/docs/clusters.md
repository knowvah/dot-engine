---
description: Einen Kasten um einige Knoten zeichnen
sourceHash: 4f103b67cadc4305b03bbde67366f31ec27c8f66f121320883bbc22d911b29ff
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Cluster {#clusters}

Ein Cluster ist ein Teil des Graphen mit einem Kasten darum, in dem nichts liegt, was nicht
dorthin gehört.

```dot sample
digraph {
  subgraph cluster_kitchen {
    label="Kitchen"; labeljust=l
    cook -> dish
    cook -> drink
  }
  order -> cook
}
```

Diese Engines zeichnen Cluster: dot, neato, fdp, osage und patchwork. In neato bleiben die
Knoten eines Clusters nicht zusammen; benutzen Sie dafür fdp. circo, twopi und sfdp lassen die
Kästen weg.

## cluster… {#syntax-cluster}

<KeywordFacts ids="syntax:cluster" />

Ein [Teilgraph](./attributes#syntax-subgraph) ist ein Cluster, wenn sein Name mit `cluster`
beginnt, in Klein- oder Großbuchstaben. Der Name wird nicht angezeigt. Für einen Titel setzen
Sie `label`.

```dot sample
digraph {
  subgraph cluster_a {
    label="outer"
    x
    subgraph cluster_b {
      label="inner"; y
    }
  }
}
```

- Ein Cluster kann in einem anderen liegen, aber zwei Cluster können sich keinen Knoten teilen.
  Der Knoten bleibt im ersten.
- Auch eine Kante setzt ihre zwei Knoten in den Cluster, wenn sie neu sind. Schreiben Sie also
  Kanten, die den Cluster verlassen, außerhalb der geschweiften Klammern.
- dot zeichnet keinen Cluster ohne Knoten.
- Eine Kante kann nicht an einem Cluster enden, sie kann nur
  [so aussehen, als täte sie es](./cluster-edges).

Färben Sie den Kasten mit [`style`](./line-styles#style), `color` und
[`fillcolor`](./fills#fillcolor), und legen Sie den Platz darin mit
[`margin`](./node-size#margin) fest.

## cluster {#cluster}

<KeywordFacts ids="attribute:cluster" />

Macht aus einem Teilgraphen einen Cluster, wie auch immer sein Name lautet. Das Gegenteil geht
nicht: Bei einem Namen, der mit `cluster` beginnt, ändert `cluster=false` nichts.

```dot sample
digraph {
  subgraph team {
    cluster=true
    ann; bob
  }
  cho
}
```

## clusterrank {#clusterrank}

<KeywordFacts ids="attribute:clusterrank type:clusterMode" />

Schaltet Cluster ab. `global` und `none` tun dasselbe: Der Kasten ist weg, und die Knoten
bleiben nicht mehr zusammen.

```dot sample
digraph {
  clusterrank=none
  subgraph cluster_x { a; b }
  c
  a -> c
}
```
