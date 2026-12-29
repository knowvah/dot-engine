---
description: Napište graf a zjistěte, co obsahuje soubor DOT
sourceHash: 87ba05371e1840a1ef8afcb33a290ff0c741745e0305b28ee9bf08f482ad4f30
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Grafy, uzly a hrany

Soubor DOT popisuje jeden graf. Pojmenujete uzly a řeknete, které jsou spojené. O tom, kde
co bude, rozhodne modul rozvržení.

```dot sample
digraph {
  wake -> eat -> work
  work -> eat
}
```

Uzel nemusíte před použitím ohlašovat: existuje, jakmile ho pojmenujete. Zalomení řádků a
mezery nemají žádný význam, stejně jako středník na konci příkazu.

## Orientovaný, nebo neorientovaný {#syntax-graph}

<KeywordFacts ids="syntax:graph syntax:digraph syntax:edge-operator" />

Každý soubor začíná jedním ze dvou slov. V `digraph` mají hrany směr, píší se `->` a
dostávají hrot šipky. V `graph` směr nemají a píší se `--`.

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

Obojí se nemíchá: `->` v `graph` je chyba a `--` v `digraph` také.

Grafu můžete dát název, jako v `digraph family { … }`. Název se v kresbě neobjeví. Tato
slova mohou být psána velkými písmeny, i ne. U názvů uzlů to neplatí: `a` a `A` jsou dva
uzly.

## Uzly {#syntax-node}

<KeywordFacts ids="syntax:node" />

Samotný název je uzel. Název je také jeho textem, pokud mu nedáte [popisek](./labels).

```dot sample
graph {
  apple; pear
  plum
}
```

Opětovné uvedení uzlu nevytvoří další. Je to tentýž uzel a můžete k němu něco přidat.

`node`, `edge`, `graph`, `digraph`, `subgraph` a `strict` mají vlastní význam. Chcete-li
některé z nich použít jako název, [dejte ho do uvozovek](./names#syntax-quoted-string).

## Několik uzlů najednou {#syntax-node-list}

<KeywordFacts ids="syntax:node-list" />

Jsou-li mezi nimi čárky, atributy, které následují, platí pro všechny tyto uzly.
Dokumentace Graphvizu to nezmiňuje.

```dot sample
graph {
  red, green, blue [shape=box]
  other
}
```

## Hrany {#syntax-edge}

<KeywordFacts ids="syntax:edge" />

Hrana spojuje dva uzly. Napíšete-li ji dvakrát, nakreslí se dvakrát; `strict` tomu brání.
Hrana může také začínat i končit u téhož uzlu.

```dot sample
digraph {
  a -> b
  a -> b
  b -> b
}
```

## Řetězy {#syntax-edge-chain}

<KeywordFacts ids="syntax:edge-chain" />

Řada uzlů s operátorem mezi každými dvěma vytvoří všechny hrany jedním příkazem. Atributy
na konci platí pro každou hranu řetězu.

```dot sample
digraph {
  a -> b -> c [color=red]
}
```

## Skupiny {#syntax-node-group}

<KeywordFacts ids="syntax:node-group" />

Složené závorky zastupují každý uzel v nich. Hrana ze skupiny do skupiny spojí každý uzel
jedné s každým uzlem druhé.

```dot sample
digraph {
  start -> { left; right }
  { left; right } -> end
}
```

## strict {#syntax-strict}

<KeywordFacts ids="syntax:strict" />

Povolí jednu hranu mezi dvěma uzly v každém směru. Když hranu napíšete znovu, její
atributy se přidají k hraně, která už existuje. To pomáhá, když soubor zapisuje program a
může se opakovat.

```dot sample
strict digraph {
  a -> b [label="first"]
  a -> b [color=red]
  b -> a
}
```

## Prázdný graf {#syntax-empty-graph}

<KeywordFacts ids="syntax:empty-graph" />

Graf, ve kterém nic není, je povolen. Kresba je také prázdná. Začněte tak, že mezi složené
závorky napíšete název.

```dot sample
graph {
}
```

*Části této stránky vycházejí z
[dokumentace Graphvizu](https://graphviz.org/doc/info/lang.html), dostupné pod licencí
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
