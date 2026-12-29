---
description: Поставить узлы на один уровень
sourceHash: b6950caf18dda7dda8b1f8cac7a2e6c138c81336ecbbdfa0b6b2c771919ed379
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Ранги

dot ставит каждый узел на уровень, который называется рангом. Ребро ведёт из своего ранга
в более низкий. Этими атрибутами можно менять, куда попадает узел.

```dot sample
digraph {
  idea -> plan -> work -> test
  idea -> budget
  { rank=same; work; budget }
}
```

## rank {#rank}

<KeywordFacts ids="attribute:rank type:rankType" />

Пишите его в [подграфе](./attributes#syntax-subgraph) с узлами, для которых он
предназначен; `{ … }` достаточно. На узле он ничего не делает.

- **`same`**: эти узлы находятся в одном ранге.
- **`min`**, **`max`**: в первом ранге или в последнем.
- **`source`**, **`sink`**: то же самое, но в ранге, где нет никакого другого узла.

```dot sample
digraph {
  start -> a -> b
  start -> end
  { rank=sink; end }
}
```

Если два из этих узлов находятся в разных кластерах, задайте также [`newrank`](#newrank).

## constraint {#constraint}

<KeywordFacts ids="attribute:constraint" />

С `false` ребро рисуется, но не влияет на ранги. Без этого `c`
здесь оказался бы ниже `b`:

```dot sample
digraph {
  a -> b
  a -> c
  b -> c [constraint=false]
}
```

## newrank {#newrank}

<KeywordFacts ids="attribute:newrank" />

По умолчанию dot находит ранги каждого кластера отдельно. Тогда `rank=same` с узлами
из двух кластеров вытягивает узел из его кластера. С `newrank=true` он находит
ранги сразу для всего графа, и узлы остаются внутри.

```dot sample
digraph {
  newrank=true
  subgraph cluster_x { a -> b }
  subgraph cluster_y { c -> d }
  { rank=same; b; c }
}
```

## TBbalance {#tbbalance}

<KeywordFacts ids="attribute:TBbalance" />

Куда поставить узел, у которого есть выбор. С `min` узел, в который не ведёт ни одно ребро,
попадает в первый ранг. С `max` узел, из которого не выходит ни одно ребро, попадает в
последний.

```dot sample
digraph {
  TBbalance=max
  a -> b -> c
  a -> x
}
```

*Части этой страницы основаны на
[документации Graphviz](https://graphviz.org/docs/attr-types/rankType/), доступной по
лицензии [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
