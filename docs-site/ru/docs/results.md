---
description: Читать позиции и размеры из вывода
sourceHash: ec24c03c92eebd1415ae38acbdbc6f3394e9b170fb126d50aba9a7a2de3bbbbd
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Что записывает компоновка

Форматы [`dot`, `xdot` и `json`](./formats) содержат граф и результаты компоновки в виде
атрибутов. Вы их не задаёте; вы их читаете.

Позиции заданы в пунктах, причём `0,0` находится слева внизу, а `y` направлена вверх. В SVG
отсчёт идёт вниз. Ширины и высоты заданы в дюймах.

| Атрибут | Где записывается |
|---|---|
| [`pos`](./positions#pos) | Узлы: центр. Рёбра: точки линии |
| `width`, `height` | Узлы: размер после компоновки |

`pos` ребра может начинаться с `e,x,y`, кончика стрелки у головы, или
`s,x,y`, кончика у хвоста. Затем идут точки кривой: одна для начала и
ещё по три на каждый отрезок.

## bb {#bb}

<KeywordFacts ids="attribute:bb type:rect" />

Рамка вокруг рисунка или кластера: лево, низ, право, верх. Во входных данных такую рамку
принимает только [`coords`](./fdp#coords).

```dot sample engine=fdp
graph {
  subgraph cluster_x {
    coords="0,0,150,60"
    a
  }
  a -- b
}
```

## lp, lwidth и lheight {#lp}

<KeywordFacts ids="attribute:lp attribute:lwidth attribute:lheight" />

Центр метки и её размер. Для меток графа, кластеров и рёбер;
для рёбер размер не записывается.

```dot sample
digraph {
  label="The graph"
  a -> b [label=step]
}
```

## xlp, head_lp и tail_lp {#xlp}

<KeywordFacts ids="attribute:xlp attribute:head_lp attribute:tail_lp" />

Центры остальных меток: [`xlabel`](./label-position#xlabel),
`headlabel` и `taillabel`.

```dot sample
digraph {
  edge [labeldistance=2.5]
  a [xlabel=outside]
  a -> b [headlabel=h, taillabel=t]
}
```

## rects {#rects}

<KeywordFacts ids="attribute:rects" />

Прямоугольники полей [записи](./records), один за другим, с пробелами
между ними.

```dot sample
digraph {
  a [shape=record, label="one|two|three"]
}
```

## vertices {#vertices}

<KeywordFacts ids="attribute:vertices type:pointList" />

Углы формы узла. Graphviz заполняет их для каждого узла, если у одного из
них есть `vertices=""`. dot-engine этого не делает.

```dot sample
digraph {
  a [shape=hexagon, vertices=""]
}
```

## samplepoints {#samplepoints}

<KeywordFacts ids="attribute:samplepoints" />

Сколько углов заменяют окружность или эллипс в [карте изображения](./image-maps),
от 4 до 60. Graphviz использует это также для `overlap=voronoi`; dot-engine не использует.

```dot sample
digraph {
  a [samplepoints=6,
     URL="https://example.com"]
}
```
