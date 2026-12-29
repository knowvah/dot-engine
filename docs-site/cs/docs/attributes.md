---
description: Nastavte atribut jedné věci, nebo všemu, co následuje
sourceHash: 3b67082eb8ac1e44756f6259cb56f39b4cb3cad3efbf416f5dccd0e174d71ff4
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Nastavení atributů

Všechno kolem vzhledu grafu je atribut: název a hodnota. Můžete ho nastavit jednomu uzlu
nebo hraně, všem, které následují, nebo celému grafu.

```dot sample
digraph {
  rankdir=LR
  node [shape=box]
  a -> b [color=red]
  b [color=blue]
}
```

Atribut, který Graphviz nezná, se ignoruje bez varování. Pokud se nic neděje, zkontrolujte
pravopis. V názvech atributů se rozlišují velká a malá písmena: `color` funguje, `Color`
ne.

## U jednoho uzlu nebo hrany {#syntax-attribute-list}

<KeywordFacts ids="syntax:attribute-list" />

Dejte atributy do hranatých závorek za uzel nebo hranu. Mezi nimi je čárka, středník nebo
jen mezera.

```dot sample
digraph {
  a [shape=box, color=red]
  a -> b [style=dashed]
}
```

Nastavíte-li tentýž atribut dvakrát, platí ten poslední.

## Několik seznamů {#syntax-multiple-attribute-lists}

<KeywordFacts ids="syntax:multiple-attribute-lists" />

Seznamy jeden za druhým udělají totéž co jeden dlouhý seznam. Programům, které zapisují
DOT, to vyhovuje víc.

```dot sample
digraph {
  a [shape=box] [color=red]
}
```

## U všeho, co následuje {#syntax-graph-attributes}

<KeywordFacts ids="syntax:graph-attributes" />

`node [ … ]` nastaví atributy všem uzlům, `edge [ … ]` všem hranám a `graph [ … ]` grafu a
jeho clusterům.

Platí **od tohoto řádku dál**. Uzly a hrany, které už existují, se nezmění. Zde `a`
vznikne před tímto řádkem a zůstane, jak byl.

```dot sample
digraph {
  a
  node [shape=box]
  edge [color=red]
  a -> b -> c
}
```

To, co nastavíte jednomu uzlu nebo hraně, má přednost před tím, co nastavíte všem.

## U samotného grafu {#syntax-graph-assignment}

<KeywordFacts ids="syntax:graph-assignment" />

Bez závorek patří atribut grafu nebo clusteru, do kterého ho napíšete.

```dot sample
digraph {
  bgcolor=lightyellow
  a -> b
}
```

Cluster přebírá atributy, které má graf ve chvíli, kdy cluster začíná. Takže `color=red`
nahoře obarví i ohraničení clusterů pod ním.

## Jen v jedné části {#syntax-subgraph}

<KeywordFacts ids="syntax:subgraph" />

To, co nastavíte všem uvnitř `subgraph`, končí u jeho uzavírací složené závorky. Použijte
ho k úpravě vzhledu některých uzlů. Sám nic nekreslí, pokud to není [cluster](./clusters).

```dot sample
digraph {
  subgraph {
    node [shape=box]
    a; b
  }
  a -> c
  b -> c
}
```

Slovo `subgraph` i název jsou nepovinné: `{ node [shape=box]; a; b }` udělá totéž. Uzel,
který už existuje, si ponechá svůj vzhled, když ho znovu uvedete v podgrafu.

## Ano, nebo ne {#type-bool}

<KeywordFacts ids="type:bool" />

Atributy, které se zapínají a vypínají, přijímají `true` a `false`. Fungují i `yes`, `no`
a celá čísla, kde `0` znamená vypnuto. Cokoli jiného, například `on`, se počítá jako
`false`.

```dot sample
digraph {
  node [shape=box, height=1]
  a [regular=true]
  b [regular=false]
}
```

*Části této stránky vycházejí z
[dokumentace Graphvizu](https://graphviz.org/doc/info/lang.html), dostupné pod licencí
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
