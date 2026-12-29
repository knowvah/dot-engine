---
description: Выбор концов ребра
sourceHash: 866723882e2b73d3a6669f518079e17adb4f86be423d11f13ea888c296eff2a0
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Наконечники стрелок

В `digraph` каждое ребро заканчивается стрелкой. Можно выбрать её форму и размер, а также
поставить стрелку на другом конце.

```dot sample
digraph {
  rankdir=LR
  client -> server [dir=both,
    arrowtail=odot, arrowhead=vee]
}
```

## dir {#dir}

<KeywordFacts ids="attribute:dir type:dirType" />

На каких концах есть стрелка. Меняется только рисунок: в `a -> b` узел `a` по-прежнему
выше `b`.

```dot sample
digraph {
  rankdir=LR
  a -> forward
  b -> back [dir=back]
  c -> both [dir=both]
  d -> none [dir=none]
}
```

У неориентированного графа `graph` стрелок нет, пока вы не зададите `dir`.

## arrowhead и arrowtail {#arrowhead}

<KeywordFacts ids="attribute:arrowhead attribute:arrowtail type:arrowType" />

Форма в конце и в начале ребра. `arrowtail` виден только с `dir=both` или `dir=back`: вот
обычная причина, по которой кажется, что он ничего не делает.

```dot sample
digraph {
  rankdir=LR
  order -> item [dir=both,
    arrowtail=diamond, arrowhead=none]
}
```

Имена пишутся строчными буквами. Для имени, которого он не знает, dot-engine рисует
обычную стрелку. Graphviz не рисует никакой и пишет предупреждение.

## arrowsize {#arrowsize}

<KeywordFacts ids="attribute:arrowsize" />

Делает стрелки больше или меньше: `2` вдвое больше. Они также растут вместе с
толстой линией.

```dot sample
digraph {
  rankdir=LR
  a -> small [arrowsize=0.5]
  b -> large [arrowsize=2]
}
```

## Треугольники {#normal}

<KeywordFacts ids="arrow:normal arrow:inv arrow:empty arrow:invempty" />

Обычная стрелка и такая же, повёрнутая наоборот. `empty` и `invempty` это более старые
имена для `onormal` и `oinv`.

```dot sample
digraph {
  rankdir=LR
  edge [arrowsize=2, arrowhead=none]
  a -> normal [arrowhead=normal]
  b -> inv [arrowhead=inv]
  c -> empty [arrowhead=empty]
  d -> invempty [arrowhead=invempty]
}
```

## Прямоугольники, кружки и черты {#box}

<KeywordFacts ids="arrow:box arrow:diamond arrow:dot arrow:tee" />

```dot sample
digraph {
  rankdir=LR; edge [arrowsize=2]
  a -> box [arrowhead=box]
  b -> diamond [arrowhead=diamond]
  c -> dot [arrowhead=dot]
  d -> tee [arrowhead=tee]
}
```

## Острия и дуги {#vee}

<KeywordFacts ids="arrow:vee arrow:open arrow:crow arrow:curve arrow:icurve" />

`open` это более старое имя для `vee`. `crow` это знак «много» на схеме базы
данных.

```dot sample
digraph {
  rankdir=LR; edge [arrowsize=2]
  a -> vee [arrowhead=vee]
  b -> open [arrowhead=open]
  c -> crow [arrowhead=crow]
  d -> curve [arrowhead=curve]
  e -> icurve [arrowhead=icurve]
}
```

## Без стрелки {#none}

<KeywordFacts ids="arrow:none" />

Линия идёт до узла. Внутри [последовательности](#multiple) `none` это
короткий отрезок простой линии.

```dot sample
digraph {
  rankdir=LR; edge [arrowsize=2]
  a -> none [arrowhead=none]
  b -> gap [arrowhead=dotnonedot]
}
```

## Полые и половинные формы {#o}

<KeywordFacts ids="arrow:o arrow:l arrow:r" />

Буквы перед именем:

- `o` оставляет форму пустой. Для `normal`, `inv`, `box`, `diamond` и `dot`.
- `l` рисует только левую половину, `r` только правую, если смотреть вдоль ребра. Для
  всех форм, кроме `dot`.

Можно использовать обе: `olbox`.

```dot sample
digraph {
  rankdir=LR; edge [arrowsize=2]
  a -> odiamond [arrowhead=odiamond]
  b -> lnormal [arrowhead=lnormal]
  c -> rnormal [arrowhead=rnormal]
  d -> olbox [arrowhead=olbox]
}
```

Всегда пишите после них форму. Одна буква в Graphviz означает обычную стрелку,
а dot-engine её игнорирует.

## Старые буквы {#e}

<KeywordFacts ids="arrow:e arrow:half" />

`e` это то же, что `o`, а `half` то же, что `l`. Они могут встретиться в старых файлах,
как `ediamond` и `halfopen`.

```dot sample
digraph {
  rankdir=LR; edge [arrowsize=2]
  a -> ediamond [arrowhead=ediamond]
  b -> halfopen [arrowhead=halfopen]
}
```

## Несколько форм {#multiple}

<KeywordFacts ids="arrow:multiple" />

Напишите до четырёх имён подряд. Первое это то, что рядом с узлом.

```dot sample
digraph {
  rankdir=LR; edge [arrowsize=1.5]
  one -> many [arrowhead=crowtee]
  a -> b [arrowhead=invdot]
  c -> d [arrowhead=normalnormal]
}
```

*Части этой страницы основаны на
[документации Graphviz](https://graphviz.org/doc/info/arrows.html), доступной по
лицензии [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
