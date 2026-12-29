---
description: Подписать ребро или только его концы
sourceHash: 1f5e0165b749223512870cad53e84b8196fe581a29806885ec18a375f00f9f93
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Метки рёбер

[`label`](./labels#label) ребра находится рядом с его серединой. Может быть также по метке
на каждом конце.

```dot sample
digraph {
  rankdir=LR
  order -> item [label="has", minlen=2,
    taillabel="1", headlabel="1..n"]
}
```

dot оставляет место для `label`. Он не оставляет места ни для меток на концах, ни для
[`xlabel`](./label-position#xlabel), поэтому они могут закрывать другие вещи.

## headlabel и taillabel {#headlabel}

<KeywordFacts ids="attribute:headlabel attribute:taillabel" />

Текст там, где ребро заканчивается, и там, где оно начинается. Делайте его коротким.

```dot sample
digraph {
  node [shape=box]
  person -> car [headlabel="0..n  ",
    taillabel="  owner"]
}
```

## labeldistance и labelangle {#labeldistance}

<KeywordFacts ids="attribute:labeldistance attribute:labelangle" />

Передвигают метки на концах. `labeldistance` это то, насколько далеко они от узла: `2`
вдвое дальше обычного. `labelangle` поворачивает их вокруг конца ребра, в
градусах против часовой стрелки; `0` это на линии.

```dot sample
digraph {
  edge [minlen=2]
  a -> b [headlabel="far",
    labeldistance=5]
  c -> d [headlabel="left",
    labelangle=60, labeldistance=3]
}
```

Если эти атрибуты заданы только у части рёбер рисунка dot, метка другого ребра может быть
обрезана на границе рисунка. Чтобы этого избежать, задайте их для всех рёбер. В Graphviz
такого не происходит.

## labelfontname, labelfontsize, labelfontcolor {#labelfontname}

<KeywordFacts ids="attribute:labelfontname attribute:labelfontsize attribute:labelfontcolor" />

Шрифт меток на концах. `label` в середине сохраняет шрифт из
[`fontname`](./fonts#fontname), `fontsize` и `fontcolor`.

```dot sample
digraph {
  rankdir=LR
  edge [labelfontname="Courier",
    labelfontsize=11, labelfontcolor=red]
  a -> b [label="middle", minlen=2,
    headlabel="end", taillabel="start"]
}
```

## labelfloat {#labelfloat}

<KeywordFacts ids="attribute:labelfloat" />

Позволяет метке лежать поверх других рёбер и узлов. Тогда рисунок может быть
уже.

```dot sample
digraph {
  a -> b [label="a long label",
    labelfloat=true]
  a -> c
}
```

## decorate {#decorate}

<KeywordFacts ids="attribute:decorate" />

Подчёркивает метку и соединяет её линией с её ребром, чтобы было ясно,
какому ребру она принадлежит.

```dot sample
digraph {
  edge [decorate=true]
  a -> b [label="first"]
  a -> c [label="second"]
}
```

## labelaligned {#labelaligned}

<KeywordFacts ids="attribute:labelaligned" />

Пишет метку вдоль ребра. Работает только для `label` и не работает для HTML-подобных
меток. В документации Graphviz об этом не упоминается.

```dot sample
digraph {
  rankdir=LR
  edge [labelaligned=true]
  a -> b [label="along"]
  a -> c [label="the edge"]
}
```
