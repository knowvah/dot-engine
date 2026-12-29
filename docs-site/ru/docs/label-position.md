---
description: Поместите заголовок над рисунком или метку рядом с узлом
sourceHash: 0ee4173e5d4a4ba3d70f74ba3a2821f0141e27aa30ec425bb46212e927fec4d7
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Где стоят метки

Метка графа находится под рисунком, метка кластера — внутри него вверху, а метка узла — в
его середине. Все их можно переместить.

```dot sample
digraph {
  label="A title at the top"
  labelloc=t
  a -> b
  a -> c
}
```

О метках на рёбрах см. раздел [Метки рёбер](./edge-labels).

## labelloc {#labelloc}

<KeywordFacts ids="attribute:labelloc" />

Выше или ниже: `t` — вверху, `b` — внизу, а `c` — посередине, что есть только у узлов. На
узле это заметно, когда узел выше своего текста.

```dot sample
digraph {
  node [shape=box, height=0.8]
  subgraph cluster_x {
    label="below"; labelloc=b
    a [labelloc=t]
    b [labelloc=b]
  }
}
```

Кластер перенимает это от графа, если граф задаёт атрибут первым.

## labeljust {#labeljust}

<KeywordFacts ids="attribute:labeljust" />

Слева или справа, для меток графа и кластеров: `l`, `c` или `r`. На узле этот атрибут ничего
не делает. Для этого см. [новые строки](./labels#syntax-escape-newline).

```dot sample
digraph {
  subgraph cluster_x {
    label="right"; labeljust=r
    a; b
  }
  label="left"; labeljust=l
}
```

## xlabel {#xlabel}

<KeywordFacts ids="attribute:xlabel" />

Вторая метка, **рядом** с узлом или ребром. Она размещается после расчёта компоновки там,
где есть место, поэтому ничего не сдвигает. Выбрать сторону нельзя.

```dot sample
digraph {
  a [xlabel="start here"]
  a -> b [xlabel="quickly"]
}
```

## forcelabels {#forcelabels}

<KeywordFacts ids="attribute:forcelabels" />

Что делать с `xlabel`, когда нет места. По умолчанию она всё равно рисуется, поверх
чего-нибудь другого. При `false` она опускается, с предупреждением.

```dot sample
graph {
  forcelabels=false
  nodesep=0.1; ranksep=0.1
  node [shape=box]
  a -- b -- c
  d -- e -- f
  g -- h -- i
  e [xlabel="where am I?"]
}
```

Замените `false` на `true`, чтобы увидеть её.

*Части этой страницы основаны на [документации Graphviz](https://graphviz.org/docs/attrs/labelloc/), доступной по лицензии [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
