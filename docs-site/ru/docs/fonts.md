---
description: Измените шрифт, его размер и цвет
sourceHash: 122c28a86648d4e15d73bea3a89ebeb0371d4733b54af770b15c0460da2e9e14
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Шрифты

Текст чёрный, высотой 14 пунктов и набран шрифтом Times, если вы не указали иное.

```dot sample
digraph {
  node [fontname=Helvetica, fontsize=12]
  a -> b
  b [fontcolor=red]
}
```

Для графа, узлов и рёбер шрифт задаётся по отдельности. Чтобы везде был один шрифт,
задайте его трижды:

```dot sample
digraph {
  graph [fontname="Courier"]
  node [fontname="Courier"]
  edge [fontname="Courier"]
  label="all the same"
  a -> b [label="yes"]
}
```

О том, как изменить только часть метки, см. [HTML-подобный текст](./html-text#font).

## fontname {#fontname}

<KeywordFacts ids="attribute:fontname" />

Имя шрифта. Сам шрифт не входит в рисунок: у того, кто смотрит на рисунок, этот шрифт должен
быть, иначе он увидит другой. Чтобы задать список, разделите имена запятыми, как в CSS.
Используется первый из имеющихся.

```dot sample
digraph {
  a [fontname="Helvetica"]
  b [fontname="Helvetica-Bold"]
  c [fontname="Georgia,serif"]
}
```

`Bold`, `Italic` и `Oblique` после дефиса работают для шрифтов, которые есть в каждом
принтере PostScript: в их числе Times, Helvetica и Courier. Для других шрифтов используйте
[HTML-подобную метку](./html-text) с `<B>` или `<I>`.

Размеры узлов подбираются по ширине текста этим шрифтом. Как dot-engine измеряет её,
описано в разделе [Измерение текста](/ru/guide/text-measurement).

## fontsize {#fontsize}

<KeywordFacts ids="attribute:fontsize" />

Размер в пунктах. Узлы растут вместе с ним. Используйте 1 или больше: меньшее число
Graphviz принимает за 1, а dot-engine пока нет.

```dot sample
digraph {
  a [fontsize=10]
  b
  c [fontsize=28]
}
```

## fontcolor {#fontcolor}

<KeywordFacts ids="attribute:fontcolor" />

Цвет только текста. Используйте имя, например `blue`, или код, например `#3366cc`.

```dot sample
digraph {
  a [fontcolor=blue]
  b [fontcolor="#cc3300"]
}
```

Два значения здесь работают иначе. `none` даёт чёрный текст, тогда как Graphviz не рисует
текст вовсе. Список цветов тоже даёт чёрный текст, с предупреждением.

## fontnames {#fontnames}

<KeywordFacts ids="attribute:fontnames" />

Как в SVG записываются имена трёх старых шрифтов: Times, Helvetica и Courier. С `svg`
Helvetica превращается в `sans-Serif`, а Courier — в `monospace`. Без этого, а также с `ps`
или `gd`, имя сохраняется и к нему добавляется общее: `Helvetica,sans-Serif`. Другие шрифты
не меняются.

```dot sample
digraph {
  fontnames=svg
  a [fontname="Helvetica"]
  b [fontname="Courier"]
}
```

Это нужно редко.

*Части этой страницы основаны на [документации Graphviz](https://graphviz.org/docs/attrs/fontname/), доступной по лицензии [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
