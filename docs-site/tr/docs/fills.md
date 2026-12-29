---
description: Bir düğümü, bir kümeyi ya da arka planı doldurun
sourceHash: a4c3d8e6f557b325dbd1f720c48f679d1db8a7566630fd6aac1c1eb17b889e03
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Dolgular ve gradyanlar

Bir şekil yalnızca `style=filled` ile isterseniz doldurulur. Bir `fillcolor` değerinin
görünmemesinin olağan nedeni budur.

```dot sample
digraph {
  node [style=filled, fillcolor=gold]
  a -> b
  b [fillcolor="white:orange"]
}
```

## fillcolor {#fillcolor}

<KeywordFacts ids="attribute:fillcolor type:colorList" />

Bir şeklin içindeki [renk](./colors) ya da bir [gradyan](#gradient), [şeritler](#striped) veya
[dilimler](#wedged) için bir renk listesi. Bir kenarda okun rengidir.

```dot sample
digraph {
  a [style=filled, fillcolor=lightblue]
  a -> b [fillcolor=red]
}
```

## filled ve unfilled {#filled}

<KeywordFacts ids="style:filled style:unfilled" />

`filled` içini `fillcolor` ile boyar. O yoksa `color` değerini alır, `color` da yoksa açık
gri olur.

`unfilled` varsayılan değerdir. Aynı listedeki bir `filled` değerini geri alamaz.

```dot sample
graph {
  node [style=filled]
  a
  b [color=orange]
  c [style=unfilled]
}
```

## bgcolor {#bgcolor}

<KeywordFacts ids="attribute:bgcolor" />

Bütün çizimin ya da bir kümenin arka planı. `style` gerektirmez.

```dot sample
digraph {
  bgcolor=lightyellow
  subgraph cluster_x {
    bgcolor=white
    a -> b
  }
}
```

`style=filled` olan bir kümede bunun yerine `fillcolor` geçerlidir.

## Gradyanlar {#gradient}

<KeywordFacts ids="color:gradient" />

Aralarında `:` olan iki renk. Biri ötekine geçer, soldan sağa. Üçüncü bir renk bir uyarıyla
yok sayılır.

```dot sample
digraph {
  bgcolor="white:lightblue"
  a [style=filled,
     fillcolor="gold:orangered"]
}
```

## gradientangle {#gradientangle}

<KeywordFacts ids="attribute:gradientangle" />

Gradyanı derece cinsinden saat yönünün tersine döndürür. `90` ile alttan üste, `270` ile
üstten alta gider.

```dot sample
graph {
  node [shape=box, style=filled,
        fillcolor="gold:orangered"]
  a [gradientangle=90]
  b [gradientangle=270]
}
```

## radial {#radial}

<KeywordFacts ids="style:radial" />

Merkezden dışa doğru bir gradyan. Şekli kendisi doldurur, bu yüzden `filled` gerekmez. Grafta
`bgcolor` içindir.

```dot sample
graph {
  node [shape=circle, width=1]
  a [style=radial,
     fillcolor="white:steelblue"]
}
```

## Farklı büyüklükte parçalar {#weighted}

<KeywordFacts ids="color:weighted" />

Bir renkten sonra `;` ile yazılan bir sayı, o rengin parçasının ne kadar büyük olduğunu
söyler, 0'dan 1'e. Kalanı, sayısı olmayan renkler paylaşır.

Bir gradyanda bu, keskin bir sınırla iki parça verir. Bir kenarda çizgiyi art arda gelen
parçalara keser:

```dot sample
digraph {
  rankdir=LR
  a [style=filled,
     fillcolor="gold;0.3:white"]
  a -> b [color="red;0.5:blue",
          penwidth=3]
}
```

## striped {#striped}

<KeywordFacts ids="style:striped" />

Her renk için bir şerit. Yalnızca kümeler ve dikdörtgen olan düğümler için. Öteki şekiller
doldurulmaz ve bir uyarı verilir.

```dot sample
graph {
  a [shape=box, width=2, style=striped,
     fillcolor="red;0.2:white:gold"]
}
```

## wedged {#wedged}

<KeywordFacts ids="style:wedged" />

Bir pasta grafiği. Yalnızca çember ya da elips olan düğümler için.

```dot sample
graph {
  a [shape=circle, width=1, style=wedged,
     fillcolor="gold;0.6:skyblue:white"]
}
```

*Bu sayfanın bazı bölümleri, [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/) lisansıyla
sunulan [Graphviz belgelerinden](https://graphviz.org/docs/attr-types/colorList/)
uyarlanmıştır.*
