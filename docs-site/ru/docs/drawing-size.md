---
description: Вписать рисунок в заданное место
sourceHash: b567bb6738ae9df8c0d1083f03d19f0ab3a00085626dc2aa932dc14e91c99000
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Размер рисунка

Рисунок имеет такой размер, какой нужен компоновке. На веб-странице часто проще всего
оставить его так и задать размер SVG в CSS: SVG можно масштабировать.

```dot sample
digraph {
  size="1.5,1.5"
  a -> b -> c
  a -> c
}
```

## size {#size}

<KeywordFacts ids="attribute:size" />

Наибольшие ширина и высота, в дюймах. Рисунок большего размера уменьшается
целиком, вместе с текстом. Одно число действует для обоих.

Рисунок меньшего размера остаётся как есть, если в конце не стоит `!`. Тогда он растёт,
пока не будет достигнуто одно из двух значений:

```dot sample
digraph {
  size="2.5!"
  a -> b
}
```

## ratio {#ratio}

<KeywordFacts ids="attribute:ratio" />

Высота, делённая на ширину. Число раздвигает узлы, пока рисунок не примет такую форму.
Сами узлы не растут.

```dot sample
digraph {
  ratio=0.5
  a -> b
  a -> c
}
```

Есть ещё несколько слов, которым нужен [`size`](#size):

- **`fill`** раздвигает узлы, пока рисунок не примет форму `size`.
- **`expand`** делает это, только если рисунок меньше `size`, и заполняет его.
  В dot dot-engine этого пока не делает; Graphviz делает.
- **`compress`** и **`auto`** предназначены для рисунков больше `size` и редко
  что-нибудь меняют.

## viewport {#viewport}

<KeywordFacts ids="attribute:viewport type:viewPort" />

Показывает только часть рисунка. Значение это `"width,height,zoom,centre"`. Ширина
и высота это размеры результата, в пунктах. Центр это
имя узла в одинарных кавычках или два числа. Без двух последних масштабирования нет, а
центром служит центр рисунка.

```dot sample
digraph {
  viewport="110,90,1.5,'b'"
  a -> b -> c
  b -> d
}
```

## dpi и resolution {#dpi}

<KeywordFacts ids="attribute:dpi attribute:resolution" />

Два имени для одного и того же: сколько пикселей в дюйме. С `144` SVG вдвое
больше. Если задать оба, учитывается `dpi`.

```dot sample
digraph {
  dpi=110
  a -> b
}
```

```dot sample
digraph {
  resolution=50
  a -> b
}
```

## quantum {#quantum}

<KeywordFacts ids="attribute:quantum" />

Округляет ширину и высоту каждого узла вверх до кратного этому числу, в
дюймах. Тогда узлы с метками примерно одной длины имеют одинаковый размер.

```dot sample
digraph {
  quantum=0.5
  node [shape=box]
  "one" -> "eleven"
  "one" -> "a hundred"
}
```

*Части этой страницы основаны на
[документации Graphviz](https://graphviz.org/docs/attrs/ratio/), доступной по
лицензии [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
