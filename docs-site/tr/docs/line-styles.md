---
description: Çizgileri kesikli ya da kalın çizin veya hiç çizmeyin
sourceHash: 951731da7e33467108134f62cdc96bc5d4909529e914f0d37edf8804e9259bff
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Çizgiler ve köşeler

```dot sample
digraph {
  node [shape=box, style=rounded]
  a -> b [style=dashed]
  a -> c [penwidth=3]
}
```

## style {#style}

<KeywordFacts ids="attribute:style type:style" />

Çizgilerin ve içinin nasıl görüneceği. Birden fazla stil için virgüllü ve tırnaklı bir liste
yazın.

```dot sample
digraph {
  a [shape=box,
     style="rounded,filled,dashed"]
}
```

- Yeni bir liste eskisinin yerine geçer. `node [style=filled]` sonrasında
  `a [style=bold]` kalındır, ama dolu değildir.
- Grafta verilen bir stil kümeleri için geçerlidir, düğümler ve kenarlar için değil.
- Bilmediği bir sözcük için bir uyarı verilir.

Bir şekli dolduran sözcükler [Dolgular ve gradyanlar](./fills#filled) sayfasındadır.

## solid, dashed ve dotted {#solid}

<KeywordFacts ids="style:solid style:dashed style:dotted" />

`solid` varsayılan değerdir. Ona yalnızca başka bir stili geri almak için gerek duyarsınız.

```dot sample
digraph {
  edge [style=dashed]
  a -> dashed
  b -> dotted [style=dotted]
  c -> solid [style=solid]
}
```

## bold {#bold}

<KeywordFacts ids="style:bold" />

`penwidth=2` ile aynıdır. Metni değiştirmez; bunun için bkz.
[`fontname`](./fonts#fontname).

```dot sample
digraph {
  a [style=bold]
  a -> b [style=bold]
}
```

## penwidth {#penwidth}

<KeywordFacts ids="attribute:penwidth" />

Çizgilerin kalınlığı, punto cinsinden. `0` ile tarayıcı hiç çizgi çizmez. `bold` ve
`setlinewidth` değerlerine üstün gelir.

```dot sample
digraph {
  a [penwidth=3]
  a -> b [penwidth=5]
  b [penwidth=0]
}
```

## invis ve invisible {#invis}

<KeywordFacts ids="style:invis style:invisible" />

Çizilmez, ama yeri boş kalır. Görünmez bir kenar [sıralar](./ranks) için yine sayılır, bu
yüzden bir düğümü bir başkasının altına koymak için kullanabilirsiniz.

```dot sample
digraph {
  a -> b
  a -> c [style=invis]
  a -> d
  d [style=invisible]
}
```

Bir kenarda `invis` yazın: `invisible` ile ok ucu kalır, Graphviz'de de böyledir. Bir kümede
yalnızca çerçeve kaybolur; düğümleri kalır.

## rounded {#rounded}

<KeywordFacts ids="style:rounded" />

Köşeli düğümler ve kümeler için yuvarlak köşeler.

```dot sample
digraph {
  subgraph cluster_x {
    style=rounded
    a [shape=box, style=rounded]
    b [shape=hexagon, style=rounded]
  }
}
```

Köşeli kenarlar için [`radius`](./routing#radius) kullanın.

## diagonals {#diagonals}

<KeywordFacts ids="style:diagonals" />

Her köşenin üzerinden geçen kısa bir çizgi. Yalnızca düğümler için.

```dot sample
digraph {
  a [shape=box, style=diagonals]
}
```

## tapered {#tapered}

<KeywordFacts ids="style:tapered" />

Başlangıcından sonuna doğru incelen bir kenar. `penwidth` başlangıçtaki genişliktir.

```dot sample
digraph {
  a -> b [style=tapered, penwidth=8,
          arrowhead=none]
}
```

`dir=back` ile kalın uç baştadır. `dir=both` ya da `none` ile ortası kalındır.

## setlinewidth {#setlinewidth}

<KeywordFacts ids="style:setlinewidth" />

[`penwidth`](#penwidth) değerini stilin bir parçası olarak yazmanın eski yolu. Tırnak
gerektirir.

```dot sample
digraph {
  a -> b [style="setlinewidth(4)"]
}
```
