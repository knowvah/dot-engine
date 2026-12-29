---
sourceHash: 3b67082eb8ac1e44756f6259cb56f39b4cb3cad3efbf416f5dccd0e174d71ff4
description: Állítson be attribútumot egyetlen dologra vagy mindenre, ami utána következik
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Attribútumok megadása

Egy gráf megjelenésével kapcsolatban minden attribútum: egy név és egy érték. Beállíthatja
egyetlen csúcsra vagy élre, mindenre, ami utána következik, vagy az egész gráfra.

```dot sample
digraph {
  rankdir=LR
  node [shape=box]
  a -> b [color=red]
  b [color=blue]
}
```

A Graphviz által nem ismert attribútum figyelmeztetés nélkül figyelmen kívül marad. Ha semmi
sem történik, ellenőrizze a helyesírást. Az attribútumnevek megkülönböztetik a kis- és
nagybetűket: a `color` működik, a `Color` nem.

## Egy csúcson vagy élen {#syntax-attribute-list}

<KeywordFacts ids="syntax:attribute-list" />

Tegye az attribútumokat szögletes zárójelbe a csúcs vagy az él után. Közéjük vessző,
pontosvessző vagy csak egy szóköz kerül.

```dot sample
digraph {
  a [shape=box, color=red]
  a -> b [style=dashed]
}
```

Ha ugyanazt az attribútumot kétszer állítja be, az utolsó számít.

## Több lista {#syntax-multiple-attribute-lists}

<KeywordFacts ids="syntax:multiple-attribute-lists" />

Az egymás után írt listák ugyanazt teszik, mint egyetlen hosszú lista. A DOT-ot író programoknak
ez egyszerűbb.

```dot sample
digraph {
  a [shape=box] [color=red]
}
```

## Mindenre, ami utána következik {#syntax-graph-attributes}

<KeywordFacts ids="syntax:graph-attributes" />

A `node [ … ]` minden csúcsra, az `edge [ … ]` minden élre, a `graph [ … ]` pedig a gráfra és a
klasztereire állít be attribútumokat.

**Attól a sortól kezdve** érvényesek. A már meglévő csúcsok és élek nem változnak. Itt az `a` a
sor előtt jön létre, és olyan marad, amilyen volt.

```dot sample
digraph {
  a
  node [shape=box]
  edge [color=red]
  a -> b -> c
}
```

Amit egyetlen csúcson vagy élen állít be, elsőbbséget élvez azzal szemben, amit mindegyikre
állít be.

## Magán a gráfon {#syntax-graph-assignment}

<KeywordFacts ids="syntax:graph-assignment" />

Zárójel nélkül az attribútum a gráfhoz tartozik, vagy ahhoz a klaszterhez, amelyben leírja.

```dot sample
digraph {
  bgcolor=lightyellow
  a -> b
}
```

A klaszter átveszi azokat az attribútumokat, amelyek a gráfon a klaszter kezdetekor megvannak.
Ezért a legfelül megadott `color=red` az alatta lévő klaszterek szegélyét is kiszínezi.

## Csak egy részben {#syntax-subgraph}

<KeywordFacts ids="syntax:subgraph" />

Amit egy `subgraph` belsejében mindenre beállít, az a záró kapcsos zárójelnél megszűnik.
Használja néhány csúcs formázására. Ő maga nem rajzol semmit, hacsak nem
[klaszter](./clusters).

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

A `subgraph` szó és a név elhagyható: a `{ node [shape=box]; a; b }` ugyanazt teszi. A már
meglévő csúcs megtartja a megjelenését, amikor egy részgráfban újra megnevezi.

## Igen vagy nem {#type-bool}

<KeywordFacts ids="type:bool" />

A be- vagy kikapcsolható attribútumok a `true` és a `false` értéket fogadják el. A `yes`, a `no`
és az egész számok is működnek, ahol a `0` a kikapcsolt állapot. Minden más, például az `on`,
`false` értéknek számít.

```dot sample
digraph {
  node [shape=box, height=1]
  a [regular=true]
  b [regular=false]
}
```

*Az oldal egyes részei a [Graphviz-dokumentáción](https://graphviz.org/doc/info/lang.html)
alapulnak, amelynek licence [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
