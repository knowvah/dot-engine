---
description: Zvětšete uzly, zmenšete je, nebo je udělejte všechny stejné
sourceHash: 3aa3d79247d7c646dc239fd62a198d8b8f3631743bebd4d9ac7b655154afd1d4
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Velikost uzlů

Uzel je tak velký, jak potřebuje jeho text, ale ne menší než `width` a `height`. Chcete-li
dát všem uzlům stejnou velikost, nastavte tyto hodnoty tak velké, aby se vešel každý text.

```dot sample
graph {
  node [shape=box, width=1.4, height=0.4]
  a
  b [label="some text"]
}
```

Velikosti jsou v **palcích** a palec má 72 bodů. To platí pro uzly; některá nastavení
clusterů používají body.

## width a height {#width}

<KeywordFacts ids="attribute:width attribute:height" />

Nejméně, kolik uzel zabere. Stále roste, když jeho text potřebuje víc. Chcete-li malý uzel,
zmenšete i text, nebo ho vypusťte pomocí `label=""`.

```dot sample
graph {
  a [width=2, height=1]
  b [width=0.2, height=0.2, label=""]
  c [width=0.2, label="still long"]
}
```

Kruh, čtverec a další pravidelné tvary používají pro obojí větší z obou hodnot.

U clusteru na nich záleží jen u takového, ve kterém nic není, ve fdp. Tam jsou v bodech.

## fixedsize {#fixedsize}

<KeywordFacts ids="attribute:fixedsize" />

S hodnotou `true` má uzel přesně velikost, kterou nastavíte, i když se text nevejde. Text
pak přečnívá a objeví se varování.

S `fixedsize=shape` má přesně tuto velikost i obrys, ale rozvržení
nechá místo pro text. Použijte ho pro malé
symboly s dlouhými názvy. Žádné varování není.

```dot sample
graph {
  node [width=0.4, height=0.4]
  a [fixedsize=true, label="long text"]
  b [fixedsize=true, label="long text"]
  c [fixedsize=shape, label="long text"]
  d [fixedsize=shape, label="long text"]
}
```

## margin {#margin}

<KeywordFacts ids="attribute:margin type:addPoint" />

Místo mezi textem a obrysem. Jedno číslo platí pro všechny strany. Ze dvou čísel, jako v
`"0.5,0.1"`, je první pro levou a pravou stranu a druhé pro horní a dolní.

```dot sample
graph {
  node [shape=box]
  a [margin=0.4]
  b [margin="0.6,0"]
  c [margin=0, width=0]
}
```

Menší okraj se projeví jen tehdy, když to `width` a `height` dovolí, proto `c` nastavuje
`width=0`.

Jinde znamená něco jiného, v jiných jednotkách:

- **U clusteru:** místo mezi jeho uzly a jeho ohraničením, v bodech. Používají ho jen dot a
  fdp a platí jen první číslo.
- **U grafu:** prázdné místo kolem kresby, v palcích.

*Části této stránky vycházejí z
[dokumentace Graphvizu](https://graphviz.org/docs/attrs/fixedsize/), dostupné pod licencí
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
