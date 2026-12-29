---
description: Сделайте узлы и рёбра кликабельными
sourceHash: 52fa22516de7f1b08b9a89e4f9380983b3857c4f8a5e58f337ca8b1a76b04149
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Ссылки и подсказки

Узлы, рёбра, кластеры и весь рисунок могут быть ссылками и могут показывать текст, когда
над ними находится указатель.

```dot sample
digraph {
  node [target=_blank]
  a [URL="https://example.com/a",
     tooltip="Open the page of a"]
  a -> b [tooltip="from a to b"]
}
```

Браузер переходит по этим ссылкам, только если SVG является частью страницы или открыт сам
по себе. В `<img>` они ничего не делают; там используйте [карту изображения](./image-maps).

Ссылка записывается в SVG как есть, в том числе та, что начинается с `javascript:`. Если
граф получен от кого-то другого, очистите SVG, прежде чем показывать его. `renderSvgInto`
[делает это сам](/ru/guide/browser).

## URL и href {#url}

<KeywordFacts ids="attribute:URL attribute:href" />

Два имени для одного и того же. Если есть оба, учитывается `href`. В адресе `\N` — это имя
узла, а `\T` и `\H` — два конца ребра.

```dot sample
digraph {
  node [URL="https://example.com/\N"]
  a -> b
  b -> c [label=more,
    href="https://example.com/\T-\H"]
}
```

На ребре ссылка находится на линии и на всех его метках.

## tooltip {#tooltip}

<KeywordFacts ids="attribute:tooltip" />

Текст, который появляется, когда указатель задерживается на чём-нибудь. Работает и без
ссылки. Ссылка без `tooltip` показывает метку.

На своей странице у узла без заливки подсказка есть только на тексте и на контуре.
Залейте его с помощью [`style=filled`](./fills) или добавьте на страницу этот CSS:
`g.node a > * { pointer-events: all }`.

```dot sample
digraph {
  a [tooltip="The start"]
  a -> b [tooltip="A step"]
}
```

## target {#target}

<KeywordFacts ids="attribute:target" />

Где открывается ссылка. `_blank` — новая вкладка. Без ссылки атрибут ничего не делает.

```dot sample
digraph {
  a [URL="https://example.com",
     target=_blank]
}
```

## Части ребра {#edge-parts}

У ребра есть четыре части, каждая из которых может быть ссылкой: линия, его метка и метки
на двух его концах. То, что вы не задали для части, берётся из `URL`, `tooltip` и `target`.

### Линия {#edgeurl}

<KeywordFacts ids="attribute:edgeURL attribute:edgehref attribute:edgetooltip attribute:edgetarget" />

```dot sample
digraph {
  a -> b [label=both,
    edgeURL="https://example.com/line",
    edgetooltip="The line",
    edgetarget=_blank]
  b -> c [edgehref="https://example.com"]
}
```

### Метка {#labelurl}

<KeywordFacts ids="attribute:labelURL attribute:labelhref attribute:labeltooltip attribute:labeltarget" />

```dot sample
digraph {
  a -> b [label=one,
    labelURL="https://example.com/label",
    labeltooltip="The label",
    labeltarget=_blank]
  b -> c [label=two,
    labelhref="https://example.com"]
}
```

### Головной конец {#headurl}

<KeywordFacts ids="attribute:headURL attribute:headhref attribute:headtooltip attribute:headtarget" />

Эти атрибуты относятся к [`headlabel`](./edge-labels#headlabel). Без него щёлкать не по
чему.

```dot sample
digraph {
  edge [labeldistance=2.5]
  a -> b [headlabel=in,
    headURL="https://example.com/head",
    headtooltip="The head",
    headtarget=_blank]
  b -> c [headlabel=in,
    headhref="https://example.com"]
}
```

### Хвостовой конец {#tailurl}

<KeywordFacts ids="attribute:tailURL attribute:tailhref attribute:tailtooltip attribute:tailtarget" />

То же самое для `taillabel`.

```dot sample
digraph {
  edge [labeldistance=2.5 labelangle=-45]
  a -> b [taillabel=out,
    tailURL="https://example.com/tail",
    tailtooltip="The tail",
    tailtarget=_blank]
  b -> c [taillabel=out,
    tailhref="https://example.com"]
}
```
