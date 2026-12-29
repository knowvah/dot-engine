---
description: Rozložte uzly dál od sebe, nebo nechte okraj kolem kresby
sourceHash: 73d9106631a7be7b948c05350856023a2fe7fe68f4550cb99d6e528d108bef38
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Rozestupy

Všechny tyto hodnoty jsou v palcích. Palec má 72 bodů, neboli 96 pixelů v prohlížeči.

```dot sample
digraph {
  nodesep=1; ranksep=0.3
  a -> b
  a -> c
}
```

neato, fdp a sfdp žádné mezery k nastavení nemají. Tam rozhoduje délka hran: viz
[Délka a váha hran](./edge-length) a [Odstranění překryvů](./overlap).

## nodesep {#nodesep}

<KeywordFacts ids="attribute:nodesep" />

Nejmenší místo mezi dvěma uzly téhož ranku.

```dot sample
digraph {
  nodesep=0.8
  a -> { b; c; d }
}
```

## ranksep {#ranksep}

<KeywordFacts ids="attribute:ranksep type:doubleList" />

V **dot** nejmenší místo mezi dvěma ranky, od spodku jednoho po vršek druhého. Přidejte slovo
`equally`, chcete-li stejnou vzdálenost mezi středy všech ranků, ať je výška uzlů jakákoli:

```dot sample
digraph {
  ranksep="0.3 equally"
  a -> b -> c -> d
  b [height=1.2]
}
```

V **twopi** je to vzdálenost od jednoho kruhu k dalšímu. Zde můžete napsat seznam s `:` mezi
čísly. První platí pro nejvnitřnější kruh a poslední pro všechny, které následují:

```dot sample engine=twopi
graph {
  ranksep="0.8:1.6"
  root=r
  r -- a -- x
  r -- b -- y
  r -- c -- z
}
```

dot bere ze seznamu jen první číslo.

## pad {#pad}

<KeywordFacts ids="attribute:pad" />

Prázdné místo kolem kresby. Se dvěma čísly, jako v `"1,0.2"`, platí první pro levou a pravou
stranu a druhé pro horní a dolní.

```dot sample
digraph {
  pad=0.5; bgcolor=lightyellow
  a -> b
}
```

`margin` na grafu také přidává místo, ale to zůstává mimo pozadí.
