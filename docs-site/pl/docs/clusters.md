---
description: Narysuj ramkę wokół kilku węzłów
sourceHash: 4f103b67cadc4305b03bbde67366f31ec27c8f66f121320883bbc22d911b29ff
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Klastry

Klaster to część grafu z ramką wokół niej, w której nie ma niczego, co tam nie należy.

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

Klastry rysują te silniki: dot, neato, fdp, osage i patchwork. W neato węzły klastra nie
trzymają się razem; do tego użyj fdp. circo, twopi i sfdp pomijają ramki.

## cluster… {#syntax-cluster}

<KeywordFacts ids="syntax:cluster" />

[Podgraf](./attributes#syntax-subgraph) jest klastrem, jeśli jego nazwa zaczyna się od
`cluster`, małymi lub wielkimi literami. Nazwa się nie pokazuje. Aby nadać tytuł, ustaw `label`.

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

- Klaster może być wewnątrz innego, ale dwa klastry nie mogą mieć wspólnego węzła. Węzeł zostaje
  w pierwszym z nich.
- Krawędź również umieszcza swoje dwa węzły w klastrze, jeśli są nowe. Dlatego krawędzie
  wychodzące z klastra pisz poza nawiasami klamrowymi.
- dot nie rysuje klastra bez węzłów.
- Krawędź nie może kończyć się na klastrze, może tylko
  [wyglądać, jakby tak było](./cluster-edges).

Pokoloruj ramkę za pomocą [`style`](./line-styles#style), `color`
i [`fillcolor`](./fills#fillcolor), a miejsce wewnątrz niej ustaw przez
[`margin`](./node-size#margin).

## cluster {#cluster}

<KeywordFacts ids="attribute:cluster" />

Robi z podgrafu klaster, niezależnie od jego nazwy. Nie potrafi zrobić odwrotnie: przy nazwie
zaczynającej się od `cluster` `cluster=false` niczego nie zmienia.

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

Wyłącza klastry. `global` i `none` robią to samo: ramka znika, a węzły przestają trzymać się
razem.

```dot sample
digraph {
  clusterrank=none
  subgraph cluster_x { a; b }
  c
  a -> c
}
```
