---
description: Vylaďte vrstvenou kresbu
sourceHash: 7dc0d67689b2580cd55ff1b3fd5564519e1f7b3520f7c6d90fa18b631893dec9
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# dot: úrovně

dot umisťuje uzly na úrovně tak, aby hrany směřovaly stejným směrem. Pracuje ve čtyřech
krocích: najde [rank](./ranks) každého uzlu, najde [pořadí](./node-order) v každém ranku,
určí pozice a nakreslí hrany.

## dot {#dot}

<KeywordFacts ids="engine:dot" />

```dot sample
digraph {
  plan -> { build; write }
  build -> test -> ship
  write -> ship
}
```

Co budete chtít změnit nejdřív, najdete na těchto stránkách: [Směr](./direction),
[Ranky](./ranks), [Rozestupy](./spacing) a [Vedení hran](./routing). Nastavení níže určují, jak
usilovně se dot snaží. Potřebujete je jen zřídka.

## mclimit {#mclimit}

<KeywordFacts ids="attribute:mclimit" />

Jak dlouho dot hledá pořadí s malým počtem křížení. S `2` se snaží dvakrát déle a s malým
číslem skončí dříve:

```dot sample
digraph {
  mclimit=0.01
  e -> g; b -> g; f -> h
  d -> f; e -> h; b -> h
}
```

## remincross {#remincross}

<KeywordFacts ids="attribute:remincross" />

dot nejprve seřadí uzly každého clusteru a potom ještě jednou projde celý graf. S `false`
druhou část vynechá.

```dot sample
digraph {
  remincross=false
  subgraph cluster_x { a; c; e }
  subgraph cluster_y { b; d; f }
  a -> h; g -> h; a -> g
  c -> h; b -> g
}
```

## searchsize {#searchsize}

<KeywordFacts ids="attribute:searchsize" />

dot zlepšuje ranky a pozice po malých krocích. Toto je počet možností, které před každým krokem
porovná. Větší číslo může dát kratší hrany a trvá déle.

```dot sample
digraph {
  searchsize=1
  a -> c; a -> h; c -> h
  f -> g; d -> e; a -> g
}
```

## nslimit a nslimit1 {#nslimit}

<KeywordFacts ids="attribute:nslimit attribute:nslimit1" />

Nejvyšší počet kroků na každý uzel grafu: `nslimit` pro pozice, `nslimit1` pro ranky. Ve
výchozím stavu žádné omezení není. Nastavte je, pokud velmi velký graf trvá příliš dlouho.

```dot sample
digraph {
  nslimit=0
  b -> h; a -> d; e -> h
  b -> d; d -> e
}
```

## phase {#phase}

<KeywordFacts ids="attribute:phase" />

Zastaví po některém kroku: `1` po rancích, `2` po pořadí, `3` po pozicích. Je to pro ty, kdo
chtějí vidět, jak dot pracuje. S `1` a `2` leží všechny uzly na jednom místě; s `3` chybějí
pouze hrany.

```dot sample
digraph {
  phase=3
  a -> b
  a -> c
}
```

## Více informací

Metoda je popsána v článku
[A Technique for Drawing Directed Graphs](https://graphviz.org/documentation/TSE93.pdf)
(1993).
