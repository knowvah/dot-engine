---
description: Düğümlerin birbirini örtmesini önleyin
sourceHash: 16b74f2667aec126da4f1f18689a9ce219a33d8e2ad738fb9b3debdb89b9363f
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Çakışmaları giderme

neato, circo ve twopi düğümlerin birbirini örtmesine aldırmaz. Olağan neden büyük
etiketlerdir. `overlap=false` düğümleri birbirinden ayırır.

```dot sample engine=neato
graph {
  overlap=false
  node [shape=box]
  hub [label="a long label"]
  hub -- { one; two; three; four }
}
```

## overlap {#overlap}

<KeywordFacts ids="attribute:overlap" />

- **`true`** düğümleri oldukları yerde bırakır.
- **`false`** ya da **`prism`** onları birbirinden ayırır ve çizimin şeklini korur. Çoğu graf
  için en iyi seçimdir.
- **`scale`** hiçbir şey çakışmayana kadar bütün uzaklıkları büyütür. **`scalexy`** bunu
  genişlik ve yükseklik için ayrı ayrı yapar.
- **`compress`** çizimi, çakışma olmadan olabildiğince küçültür.
- **`vpsc`** ve **`ortho`** düğümleri gerektiği kadar az, yana ya da yukarı ve aşağı
  hareket ettirir.
- **`voronoi`** her düğüme kendine ait bir alan verir. Hızlıdır, ama şekli yitirir.

```dot sample engine=neato
graph {
  overlap=voronoi
  node [shape=box]
  hub [label="a long label"]
  hub -- { one; two; three; four }
}
```

dot'un buna gereksinimi yoktur ve onu yok sayar. Bilinmeyen bir sözcük uyarı verir ve
`false` sayılır.

## sep {#sep}

<KeywordFacts ids="attribute:sep type:addDouble" />

Çakışmalar giderilirken her düğümün çevresinde ne kadar yer bırakılacağı. Bir `+` ve punto
sayısı yazın. `"+20,5"` örneğindeki gibi iki sayı, yanlar için ve üst ile alt içindir.

```dot sample engine=neato
graph {
  overlap=false; sep="+20"
  node [shape=box]
  hub [label="a long label"]
  hub -- { one; two; three; four }
}
```

`+` olmadan sayı, düğümlerin ne kadar büyütüleceğini söyler: `0.5` boyutlarının yarısını
ekler. `overlap=false` ile `+` olmayan bir
sayı hiçbir şey yapmaz.

## esep {#esep}

<KeywordFacts ids="attribute:esep" />

Bir düğüm ile onun çevresinden dolaşan kenarlar arasındaki yer, `sep` gibi yazılır. `sep`'ten
küçük tutun, yoksa kenarlar geçecek yol bulamaz. [`splines`](./routing#splines) gerektirir.

```dot sample engine=neato
graph {
  splines=true; sep="+20"; esep="+15"
  a [pos="0,0!"]
  m [pos="1.2,0.1!"]
  b [pos="2.4,0!"]
  a -- b
}
```

## scale {#scale}

<KeywordFacts ids="attribute:scale" />

Çakışmalar giderilmeden önce uzaklıkları çarpar. Düğümler boyutlarını korur. `"2,1"`
örneğindeki gibi iki sayı, genişlik ve yükseklik içindir.

```dot sample engine=neato
graph {
  scale=1.8
  a -- b -- c -- a
  c -- d
}
```

## overlap_scaling {#overlap_scaling}

<KeywordFacts ids="attribute:overlap_scaling" />

`prism` içindir; o, önce çizimi ölçekler, sonra çakışmaları giderir. Sıfırın üstündeki bir
sayı ölçeğin kendisidir. Sıfırın altındaki bir sayı, bir düğümün ortalama boyutuyla
çarpılır. `0` ile hiçbir şey ölçeklenmez, bu da daha sıkı bir sonuç verir.

```dot sample engine=neato
graph {
  overlap=false; overlap_scaling=0
  node [shape=box, width=1.5]
  a -- b -- c -- d -- a
  a -- c; b -- d
}
```

## overlap_shrink {#overlap_shrink}

<KeywordFacts ids="attribute:overlap_shrink" />

`prism` sonrasında çizim olabildiğince küçültülür. `false` bunu atlar.

```dot sample engine=neato
graph {
  overlap=false; overlap_shrink=false
  a -- b -- d -- c -- a
  d -- e -- b
}
```

## voro_margin {#voro_margin}

<KeywordFacts ids="attribute:voro_margin" />

`voronoi` için: çizimin çevresindeki alanın her adımda ne kadar büyüyeceği. `0.05` yüzde beş
demektir.

```dot sample engine=neato
graph {
  overlap=voronoi; voro_margin=0.5
  node [shape=box, width=1.5]
  a -- b -- c -- d -- a
  a -- c; b -- d
}
```

*Bu sayfanın bazı bölümleri, [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/) lisansıyla
sunulan [Graphviz belgelerinden](https://graphviz.org/docs/attrs/overlap/) uyarlanmıştır.*
