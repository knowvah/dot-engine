---
description: Напишите граф и узнайте, что содержится в файле DOT
sourceHash: 87ba05371e1840a1ef8afcb33a290ff0c741745e0305b28ee9bf08f482ad4f30
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Графы, узлы и рёбра

Файл DOT описывает один граф. Вы называете узлы и указываете, какие из них соединены.
Где что окажется, решает механизм компоновки.

```dot sample
digraph {
  wake -> eat -> work
  work -> eat
}
```

Объявлять узел перед использованием не нужно: он существует, как только вы его назвали.
Переносы строк и пробелы ничего не значат, как и точка с запятой в конце оператора.

## Ориентированный или неориентированный {#syntax-graph}

<KeywordFacts ids="syntax:graph syntax:digraph syntax:edge-operator" />

Каждый файл начинается с одного из двух слов. В `digraph` у рёбер есть направление, они
записываются как `->` и получают наконечник стрелки. В `graph` направления нет, и рёбра
записываются как `--`.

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

Эти два вида не смешиваются: `->` в `graph` — ошибка, и `--` в `digraph` тоже.

Графу можно дать имя, как в `digraph family { … }`. На рисунке имя не показывается. Эти
слова можно писать заглавными буквами или нет. С именами узлов так нельзя: `a` и `A` —
это два узла.

## Узлы {#syntax-node}

<KeywordFacts ids="syntax:node" />

Имя само по себе — это узел. Имя служит и его текстом, если вы не задали ему
[метку](./labels).

```dot sample
graph {
  apple; pear
  plum
}
```

Если назвать узел ещё раз, второй не появится. Это тот же узел, и его можно дополнить.

У слов `node`, `edge`, `graph`, `digraph`, `subgraph` и `strict` есть собственное значение.
Чтобы использовать такое слово как имя, [возьмите его в кавычки](./names#syntax-quoted-string).

## Несколько узлов сразу {#syntax-node-list}

<KeywordFacts ids="syntax:node-list" />

Если перечислить узлы через запятую, следующие за ними атрибуты получат все эти узлы. В
документации Graphviz об этом не упоминается.

```dot sample
graph {
  red, green, blue [shape=box]
  other
}
```

## Рёбра {#syntax-edge}

<KeywordFacts ids="syntax:edge" />

Ребро соединяет два узла. Если написать его дважды, оно и нарисуется дважды; `strict`
этому препятствует. Ребро может также начинаться и заканчиваться в одном и том же узле.

```dot sample
digraph {
  a -> b
  a -> b
  b -> b
}
```

## Цепочки {#syntax-edge-chain}

<KeywordFacts ids="syntax:edge-chain" />

Ряд узлов с оператором между каждыми двумя соседними создаёт все эти рёбра одним
оператором. Атрибуты в конце получает каждое ребро цепочки.

```dot sample
digraph {
  a -> b -> c [color=red]
}
```

## Группы {#syntax-node-group}

<KeywordFacts ids="syntax:node-group" />

Фигурные скобки означают все узлы внутри них. Ребро от группы к группе соединяет каждый
узел первой с каждым узлом второй.

```dot sample
digraph {
  start -> { left; right }
  { left; right } -> end
}
```

## strict {#syntax-strict}

<KeywordFacts ids="syntax:strict" />

Допускает одно ребро между двумя узлами в каждом направлении. Если написать ребро ещё раз,
его атрибуты достанутся уже существующему ребру. Это помогает, когда файл пишет программа,
которая может повторяться.

```dot sample
strict digraph {
  a -> b [label="first"]
  a -> b [color=red]
  b -> a
}
```

## Пустой граф {#syntax-empty-graph}

<KeywordFacts ids="syntax:empty-graph" />

Граф, в котором ничего нет, допускается. Рисунок тоже пустой. Для начала впишите имя между
фигурными скобками.

```dot sample
graph {
}
```

*Части этой страницы основаны на [документации Graphviz](https://graphviz.org/doc/info/lang.html), доступной по лицензии [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
