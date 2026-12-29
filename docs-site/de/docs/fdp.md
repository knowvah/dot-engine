---
description: Ein Netzwerk zeichnen, das Cluster hat
sourceHash: 3ad588b3f0e8b6b30c09d2c0013a6809d4e70ab8684d7cae42a4ca66fb686d57
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# fdp: Federn mit Clustern

fdp zieht Knoten entlang der Kanten zusammen und drückt alle anderen auseinander. Unter den
Engines für Netzwerke ist es die einzige, die [Cluster](./clusters) zusammenhält.

## fdp {#fdp}

<KeywordFacts ids="engine:fdp" />

```dot sample engine=fdp
graph {
  subgraph cluster_a { a -- b -- c }
  subgraph cluster_b { d -- e }
  c -- d
}
```

Knoten überlappen sich nicht. In fdp kann eine Kante auch
[an einem Cluster enden](./cluster-edges).

## K {#k}

<KeywordFacts ids="attribute:K" />

Die Länge, die eine Kante haben soll, in Zoll, wenn sie kein eigenes
[`len`](./edge-length#len) hat. Ein größeres `K` drückt außerdem alle Knoten weiter auseinander,
sodass auch die anderen Kanten länger werden. Es gilt für den ganzen Graphen; in einem Cluster
bewirkt es nichts.

```dot sample engine=fdp
graph {
  K=0.8
  a -- b -- c -- a
  c -- d
}
```

## T0 {#t0}

<KeywordFacts ids="attribute:T0" />

Wie weit sich ein Knoten im ersten Schritt bewegen darf. Es wird mit jedem Schritt weniger, wie
wenn etwas abkühlt. Wenn eine Zeichnung verheddert aussieht, probieren Sie eine größere Zahl.

```dot sample engine=fdp
graph {
  T0=3
  a -- b -- c -- d -- a
  a -- e -- f -- c
}
```

[`maxiter`](./neato#maxiter), die Zahl der Schritte, wirkt auch in fdp.

## coords {#coords}

<KeywordFacts ids="attribute:coords" />

Legt den Kasten eines Clusters fest: links, unten, rechts und oben, in Punkt (pt).

```dot sample engine=fdp
graph {
  subgraph cluster_a {
    coords="0,0,200,60"
    a; b
  }
  a -- c
}
```

## Mehr dazu

[Graph Drawing by Force-Directed Placement](https://doi.org/10.1002/spe.4380211102)
(1991)
