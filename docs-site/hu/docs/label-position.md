---
sourceHash: 0ee4173e5d4a4ba3d70f74ba3a2821f0141e27aa30ec425bb46212e927fec4d7
description: Tegyen címet a rajz fölé vagy címkét egy csúcs mellé
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Hová kerülnek a címkék

A gráf címkéje a rajz alatt, a klaszteré fent a klaszteren belül, a csúcsé pedig a csúcs
közepén van. Mindegyiket áthelyezheti.

```dot sample
digraph {
  label="A title at the top"
  labelloc=t
  a -> b
  a -> c
}
```

Az élek címkéiről lásd: [Élek címkéi](./edge-labels).

## labelloc {#labelloc}

<KeywordFacts ids="attribute:labelloc" />

Fent vagy lent: a `t` a teteje, a `b` az alja, a `c` pedig a közepe, ami csak csúcsoknál
létezik. Csúcson akkor látszik, ha a csúcs magasabb a szövegénél.

```dot sample
digraph {
  node [shape=box, height=0.8]
  subgraph cluster_x {
    label="below"; labelloc=b
    a [labelloc=t]
    b [labelloc=b]
  }
}
```

A klaszter átveszi ezt a gráftól, ha a gráf állítja be előbb.

## labeljust {#labeljust}

<KeywordFacts ids="attribute:labeljust" />

Balra vagy jobbra, a gráf és a klaszterek címkéihez: `l`, `c` vagy `r`. Csúcson hatástalan.
Ahhoz lásd: [új sorok](./labels#syntax-escape-newline).

```dot sample
digraph {
  subgraph cluster_x {
    label="right"; labeljust=r
    a; b
  }
  label="left"; labeljust=l
}
```

## xlabel {#xlabel}

<KeywordFacts ids="attribute:xlabel" />

Egy második címke a csúcs vagy az él **mellett**. Az elrendezés elkészülte után kerül a helyére,
oda, ahol van hely, ezért semmit sem mozdít el. Az oldalt nem választhatja meg.

```dot sample
digraph {
  a [xlabel="start here"]
  a -> b [xlabel="quickly"]
}
```

## forcelabels {#forcelabels}

<KeywordFacts ids="attribute:forcelabels" />

Mi történjen egy `xlabel` címkével, ha nincs hely. Alapértelmezés szerint akkor is kirajzolódik,
valami más tetejére. `false` értékkel elmarad, figyelmeztetéssel.

```dot sample
graph {
  forcelabels=false
  nodesep=0.1; ranksep=0.1
  node [shape=box]
  a -- b -- c
  d -- e -- f
  g -- h -- i
  e [xlabel="where am I?"]
}
```

Ha látni akarja, cserélje a `false` értéket `true` értékre.

*Az oldal egyes részei a [Graphviz-dokumentáción](https://graphviz.org/docs/attrs/labelloc/)
alapulnak, amelynek licence [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
