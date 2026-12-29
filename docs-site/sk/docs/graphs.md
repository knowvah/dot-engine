---
description: Napíšte graf a zistite, čo obsahuje súbor DOT
sourceHash: 87ba05371e1840a1ef8afcb33a290ff0c741745e0305b28ee9bf08f482ad4f30
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Grafy, uzly a hrany

Súbor DOT opisuje jeden graf. Pomenujete uzly a poviete, ktoré sú spojené. O tom, kam čo patrí,
rozhoduje modul rozloženia.

```dot sample
digraph {
  wake -> eat -> work
  work -> eat
}
```

Uzol nemusíte pred použitím ohlásiť: existuje, len čo ho pomenujete. Zalomenia riadkov a medzery
nič neznamenajú, rovnako ako bodkočiarka na konci príkazu.

## Orientovaný alebo neorientovaný {#syntax-graph}

<KeywordFacts ids="syntax:graph syntax:digraph syntax:edge-operator" />

Každý súbor sa začína jedným z dvoch slov. V `digraph` majú hrany smer, píšu sa `->` a dostávajú
hrot šípky. V `graph` smer nemajú a píšu sa `--`.

```dot sample
digraph {
  parent -> child
}
```

```dot sample
graph {
  brother -- sister
}
```

Tieto dva sa nemiešajú: `->` v `graph` je chyba, a rovnako `--` v `digraph`.

Grafu môžete dať názov, ako v `digraph family { … }`. Názov sa v kresbe nezobrazí. Tieto slová
môžu byť napísané veľkými písmenami aj nie. Pri názvoch uzlov to neplatí: `a` a `A` sú dva uzly.

## Uzly {#syntax-node}

<KeywordFacts ids="syntax:node" />

Samotný názov je uzol. Názov je zároveň jeho textom, pokiaľ mu nedáte
[popisok](./labels).

```dot sample
graph {
  apple; pear
  plum
}
```

Opätovné pomenovanie uzla nevytvorí ďalší. Je to ten istý uzol a môžete mu niečo pridať.

`node`, `edge`, `graph`, `digraph`, `subgraph` a `strict` majú vlastný význam. Ak chcete niektoré
z nich použiť ako názov, [dajte ho do úvodzoviek](./names#syntax-quoted-string).

## Viac uzlov naraz {#syntax-node-list}

<KeywordFacts ids="syntax:node-list" />

Ak sú medzi nimi čiarky, atribúty, ktoré nasledujú, platia pre všetky tieto uzly. Dokumentácia
Graphvizu to nespomína.

```dot sample
graph {
  red, green, blue [shape=box]
  other
}
```

## Hrany {#syntax-edge}

<KeywordFacts ids="syntax:edge" />

Hrana spája dva uzly. Ak ju napíšete dvakrát, nakreslí sa dvakrát; `strict` tomu zabráni. Hrana
sa môže aj začínať a končiť v tom istom uzle.

```dot sample
digraph {
  a -> b
  a -> b
  b -> b
}
```

## Reťaze {#syntax-edge-chain}

<KeywordFacts ids="syntax:edge-chain" />

Rad uzlov s operátorom medzi každými dvoma vytvorí všetky hrany jedným príkazom. Atribúty na
konci platia pre každú hranu v reťazi.

```dot sample
digraph {
  a -> b -> c [color=red]
}
```

## Skupiny {#syntax-node-group}

<KeywordFacts ids="syntax:node-group" />

Zložené zátvorky zastupujú každý uzol, ktorý je v nich. Hrana zo skupiny do skupiny spojí každý
uzol jednej s každým uzlom druhej.

```dot sample
digraph {
  start -> { left; right }
  { left; right } -> end
}
```

## strict {#syntax-strict}

<KeywordFacts ids="syntax:strict" />

Povoľuje jednu hranu medzi dvoma uzlami v každom smere. Keď hranu napíšete znova, jej atribúty
sa priradia hrane, ktorá už existuje. Pomáha to, keď súbor píše program a môže sa opakovať.

```dot sample
strict digraph {
  a -> b [label="first"]
  a -> b [color=red]
  b -> a
}
```

## Prázdny graf {#syntax-empty-graph}

<KeywordFacts ids="syntax:empty-graph" />

Graf, v ktorom nič nie je, je povolený. Aj kresba je prázdna. Začnite tým, že medzi zložené
zátvorky napíšete názov.

```dot sample
graph {
}
```

*Časti tejto stránky vychádzajú z
[dokumentácie Graphvizu](https://graphviz.org/doc/info/lang.html), dostupnej pod licenciou
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
