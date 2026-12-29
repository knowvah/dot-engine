---
description: Сделать ребро длиннее, короче или прямее
sourceHash: 6c9a090e88fee634b5db5ec1dd6b3106a8395e88373dce508a8abc9d1d4889de
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Длина и вес рёбер

dot и механизмы с пружинами измеряют ребро по-разному, поэтому у каждого есть свой
атрибут.

```dot sample
digraph {
  a -> b [minlen=2]
  a -> c
}
```

| Вы используете | Для длины | Для притяжения |
|---|---|---|
| dot | [`minlen`](#minlen), в рангах | [`weight`](#weight) |
| neato, fdp | [`len`](#len), в дюймах | [`weight`](#weight) |

В остальных механизмах задать длину ребра нельзя.

## minlen {#minlen}

<KeywordFacts ids="attribute:minlen" />

Наименьшее число рангов между двумя узлами. С `0` они могут быть в одном ранге.
Дробная часть отбрасывается: `1.7` это `1`.

```dot sample
digraph {
  a -> b [minlen=3]
  a -> c [minlen=0]
}
```

Это минимум: ребро становится длиннее, если другие рёбра раздвигают узлы.

## len {#len}

<KeywordFacts ids="attribute:len" />

Длина, которую механизм старается придать ребру, от центра одного узла до центра
другого. Она редко получается точной, потому что рёбра тянут друг друга.

```dot sample engine=neato
graph {
  a -- b [len=2.5]
  a -- c
  a -- d
}
```

## weight {#weight}

<KeywordFacts ids="attribute:weight" />

Насколько важно ребро. В **dot** ребро с большим весом становится короче
и прямее. Здесь оно ставит `c` прямо под `a`:

```dot sample
digraph {
  a -> b
  a -> c [weight=9]
}
```

В dot это должно быть целое число; `0` тоже работает и означает, что ребро не имеет
значения для компоновки.

В **fdp** больший вес притягивает узлы к расстоянию, которого требует `len`. В
**neato** это так только с [`mode=KK`](./neato#mode). В других его режимах, а также в circo,
osage и sfdp `weight` ничего не делает.

```dot sample engine=neato
graph {
  mode=KK
  a -- b -- c -- d -- a
  a -- c [len=2, weight=9]
}
```

В **twopi** ребро с `weight=0` не учитывается, когда механизм ищет путь
к центру.

*Части этой страницы основаны на
[документации Graphviz](https://graphviz.org/docs/attrs/weight/), доступной по
лицензии [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
