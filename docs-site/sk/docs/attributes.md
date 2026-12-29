---
description: Nastavte atribút jednej veci alebo všetkému, čo nasleduje
sourceHash: 3b67082eb8ac1e44756f6259cb56f39b4cb3cad3efbf416f5dccd0e174d71ff4
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Nastavenie atribútov

Všetko, čo sa týka vzhľadu grafu, je atribút: názov a hodnota. Môžete ho nastaviť jednému uzlu
alebo hrane, všetkým, ktoré nasledujú, alebo celému grafu.

```dot sample
digraph {
  rankdir=LR
  node [shape=box]
  a -> b [color=red]
  b [color=blue]
}
```

Atribút, ktorý Graphviz nepozná, sa ignoruje bez varovania. Ak sa nič nedeje, skontrolujte
pravopis. V názvoch atribútov sa rozlišujú veľké a malé písmená: `color` funguje, `Color` nie.

## Na jednom uzle alebo hrane {#syntax-attribute-list}

<KeywordFacts ids="syntax:attribute-list" />

Atribúty dajte do hranatých zátvoriek za uzol alebo hranu. Medzi ne patrí čiarka, bodkočiarka
alebo len medzera.

```dot sample
digraph {
  a [shape=box, color=red]
  a -> b [style=dashed]
}
```

Keď ten istý atribút nastavíte dvakrát, platí posledný.

## Viac zoznamov {#syntax-multiple-attribute-lists}

<KeywordFacts ids="syntax:multiple-attribute-lists" />

Niekoľko zoznamov za sebou urobí to isté ako jeden dlhý zoznam. Programom, ktoré píšu DOT, to
príde jednoduchšie.

```dot sample
digraph {
  a [shape=box] [color=red]
}
```

## Na všetkom, čo nasleduje {#syntax-graph-attributes}

<KeywordFacts ids="syntax:graph-attributes" />

`node [ … ]` nastavuje atribúty všetkým uzlom, `edge [ … ]` všetkým hranám a
`graph [ … ]` grafu a jeho klastrom.

Platia **od toho riadka ďalej**. Uzly a hrany, ktoré už existujú, sa nemenia. Tu `a` vzniká
pred týmto riadkom a zostáva, aké bolo.

```dot sample
digraph {
  a
  node [shape=box]
  edge [color=red]
  a -> b -> c
}
```

To, čo nastavíte jednému uzlu alebo hrane, má prednosť pred tým, čo nastavíte všetkým.

## Na samotnom grafe {#syntax-graph-assignment}

<KeywordFacts ids="syntax:graph-assignment" />

Bez zátvoriek patrí atribút grafu alebo klastru, v ktorom ho napíšete.

```dot sample
digraph {
  bgcolor=lightyellow
  a -> b
}
```

Klaster preberá atribúty, ktoré má graf vo chvíli, keď sa klaster začína. Takže `color=red`
na začiatku zafarbí aj ohraničenia klastrov pod ním.

## Len v jednej časti {#syntax-subgraph}

<KeywordFacts ids="syntax:subgraph" />

To, čo nastavíte všetkým vnútri `subgraph`, končí pri jeho uzatváracej zátvorke. Použite ho na
úpravu štýlu niektorých uzlov. Sám nič nekreslí, pokiaľ to nie je
[klaster](./clusters).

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

Slovo `subgraph` a názov sú voliteľné: `{ node [shape=box]; a; b }` robí to isté. Uzol, ktorý
už existuje, si zachová vzhľad, keď ho znova pomenujete v podgrafe.

## Áno alebo nie {#type-bool}

<KeywordFacts ids="type:bool" />

Atribúty, ktoré sú zapnuté alebo vypnuté, prijímajú `true` a `false`. Fungujú aj `yes`, `no`
a celé čísla, pričom `0` znamená vypnuté. Všetko ostatné, napríklad `on`, sa počíta ako
`false`.

```dot sample
digraph {
  node [shape=box, height=1]
  a [regular=true]
  b [regular=false]
}
```

*Časti tejto stránky vychádzajú z
[dokumentácie Graphvizu](https://graphviz.org/doc/info/lang.html), dostupnej pod licenciou
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
