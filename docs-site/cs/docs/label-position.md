---
description: Dejte titulek nad kresbu, nebo popisek vedle uzlu
sourceHash: 0ee4173e5d4a4ba3d70f74ba3a2821f0141e27aa30ec425bb46212e927fec4d7
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Kde stojí popisky

Popisek grafu je pod kresbou, popisek clusteru je nahoře uvnitř něj a popisek uzlu je v jeho
středu. Všechny můžete přesunout.

```dot sample
digraph {
  label="A title at the top"
  labelloc=t
  a -> b
  a -> c
}
```

Popisky hran najdete v části [Popisky hran](./edge-labels).

## labelloc {#labelloc}

<KeywordFacts ids="attribute:labelloc" />

Nahoru, nebo dolů: `t` je nahoře, `b` dole a `c` uprostřed, což mají jen uzly. U uzlu se to
projeví, když je uzel vyšší než jeho text.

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

Cluster to přebírá od grafu, pokud to graf nastaví dřív.

## labeljust {#labeljust}

<KeywordFacts ids="attribute:labeljust" />

Vlevo, nebo vpravo, pro popisky grafu a clusterů: `l`, `c` nebo `r`. U uzlu nedělá nic. K
tomu viz [nové řádky](./labels#syntax-escape-newline).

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

Druhý popisek, **vedle** uzlu nebo hrany. Umísťuje se po dokončení rozvržení tam, kde je
místo, takže ničím nepohne. Stranu si vybrat nemůžete.

```dot sample
digraph {
  a [xlabel="start here"]
  a -> b [xlabel="quickly"]
}
```

## forcelabels {#forcelabels}

<KeywordFacts ids="attribute:forcelabels" />

Co dělat s `xlabel`, když není místo. Ve výchozím stavu se přesto nakreslí, přes něco
jiného. S `false` se vypustí a objeví se varování.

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

Změňte `false` na `true` a uvidíte ho.

*Části této stránky vycházejí z
[dokumentace Graphvizu](https://graphviz.org/docs/attrs/labelloc/), dostupné pod licencí
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
