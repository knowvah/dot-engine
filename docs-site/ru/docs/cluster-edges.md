---
description: Закончить ребро на границе кластера
sourceHash: 7871ae136cbf933b339c33492bd1fb8283efef4d4b14dffc35f107d041308b3d
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Рёбра к кластерам

Ребро всегда соединяет два узла. Чтобы оно выглядело так, будто соединяет два кластера,
проведите его между узлами в каждом из них и позвольте dot обрезать его на границах.

```dot sample
digraph {
  compound=true; ranksep=0.9
  subgraph cluster_shop {
    label="Shop"; cart -> order
  }
  subgraph cluster_bank {
    label="Bank"; check -> pay
  }
  order -> check [ltail=cluster_shop,
                  lhead=cluster_bank]
}
```

Нужны три вещи:

1. `compound=true` на графе.
2. Ребро между двумя настоящими узлами, по одному в каждом кластере.
3. `lhead`, `ltail` или оба на этом ребре, с **именем** кластера. Здесь имя
   `cluster_bank`; `Банк` это только его метка.

Это делает только механизм dot. Остальные проводят ребро до узла.

## compound {#compound}

<KeywordFacts ids="attribute:compound" />

Включает обрезание для всего графа. Без него `lhead` и `ltail` ничего не делают, и
предупреждения нет. Уберите из этого примера первую строку, чтобы увидеть, как
ребро идёт дальше, до `b`.

```dot sample
digraph {
  compound=true
  subgraph cluster_one { b; c }
  a -> b [lhead=cluster_one]
}
```

## lhead {#lhead}

<KeywordFacts ids="attribute:lhead" />

Кластер, в котором ребро заканчивается. Наконечник стрелки переносится на его границу.
Узел на головном конце ребра должен быть в этом кластере, а узел на хвостовом конце не
должен.

```dot sample
digraph {
  compound=true
  subgraph cluster_team { ann; bob; cho }
  boss -> bob [lhead=cluster_team]
}
```

Если имя неверное или узел не находится в кластере, dot проводит ребро до
узла и пишет предупреждение.

## ltail {#ltail}

<KeywordFacts ids="attribute:ltail" />

Кластер, в котором ребро начинается. Узел на хвостовом конце ребра должен быть в
этом кластере, а узел на головном конце не должен.

```dot sample
digraph {
  compound=true
  subgraph cluster_team { ann; bob; cho }
  bob -> report [ltail=cluster_team]
}
```

В неориентированном графе хвост это узел, который вы написали первым: в `a -- b` это
`a`.

## Выбирайте узел внимательно

Ребро сначала рассчитывается между двумя узлами, а обрезается потом. Поэтому узел,
который вы выберете, определяет, где ребро встречает границу. В широком кластере берите
узел в середине. Здесь оба ребра заканчиваются на одном и том же кластере, но в разных
местах.

```dot sample
digraph {
  compound=true
  subgraph cluster_team { ann; bob; cho }
  x -> ann [lhead=cluster_team]
  y -> cho [lhead=cluster_team]
}
```

*Части этой страницы основаны на
[документации Graphviz](https://graphviz.org/docs/attrs/compound/), доступной по
лицензии [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
