---
description: Нарисовать рамку вокруг нескольких узлов
sourceHash: 4f103b67cadc4305b03bbde67366f31ec27c8f66f121320883bbc22d911b29ff
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Кластеры

Кластер это часть графа с рамкой вокруг неё, внутри которой нет ничего постороннего.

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

Кластеры рисуют эти механизмы: dot, neato, fdp, osage и patchwork. В neato узлы
кластера не держатся вместе; для этого используйте fdp. circo, twopi и sfdp
опускают рамки.

## cluster… {#syntax-cluster}

<KeywordFacts ids="syntax:cluster" />

[Подграф](./attributes#syntax-subgraph) является кластером, если его имя начинается с
`cluster`, строчными или заглавными буквами. Имя не показывается. Для заголовка задайте
`label`.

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

- Кластер может быть внутри другого, но два кластера не могут иметь общий узел. Узел
  остаётся в первом.
- Ребро тоже помещает свои два узла в кластер, если они новые. Поэтому рёбра,
  выходящие из кластера, пишите за фигурными скобками.
- dot не рисует кластер без узлов.
- Ребро не может заканчиваться на кластере, оно может только
  [выглядеть так](./cluster-edges).

Раскрасьте рамку с помощью [`style`](./line-styles#style), `color` и
[`fillcolor`](./fills#fillcolor), а место внутри неё задайте с помощью
[`margin`](./node-size#margin).

## cluster {#cluster}

<KeywordFacts ids="attribute:cluster" />

Делает подграф кластером, как бы он ни назывался. Обратного он не может: если имя
начинается с `cluster`, `cluster=false` ничего не меняет.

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

Отключает кластеры. `global` и `none` делают одно и то же: рамка исчезает, и узлы
больше не держатся вместе.

```dot sample
digraph {
  clusterrank=none
  subgraph cluster_x { a; b }
  c
  a -> c
}
```
