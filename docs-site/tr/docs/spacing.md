---
description: Düğümleri yayın ya da çizimin çevresinde kenar boşluğu bırakın
sourceHash: 73d9106631a7be7b948c05350856023a2fe7fe68f4550cb99d6e528d108bef38
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Aralıklar

Bunların hepsi inç cinsindendir. Bir inç 72 punto ya da tarayıcıda 96 pikseldir.

```dot sample
digraph {
  nodesep=1; ranksep=0.3
  a -> b
  a -> c
}
```

neato, fdp ve sfdp'de ayarlanacak aralık yoktur. Orada kenarların uzunluğu belirler: bkz.
[Kenar uzunluğu ve ağırlığı](./edge-length) ve [Çakışmaları giderme](./overlap).

## nodesep {#nodesep}

<KeywordFacts ids="attribute:nodesep" />

Aynı sıradaki iki düğüm arasındaki en küçük boşluk.

```dot sample
digraph {
  nodesep=0.8
  a -> { b; c; d }
}
```

## ranksep {#ranksep}

<KeywordFacts ids="attribute:ranksep type:doubleList" />

**dot**'ta iki sıra arasındaki en küçük boşluk, birinin altından ötekinin üstüne. Düğümlerin
yüksekliği ne olursa olsun bütün sıraların merkezleri arasında aynı uzaklığı elde etmek için
`equally` sözcüğünü ekleyin:

```dot sample
digraph {
  ranksep="0.3 equally"
  a -> b -> c -> d
  b [height=1.2]
}
```

**twopi**'de bir çemberden sonrakine olan uzaklıktır. Burada, sayıların arasına `:` koyarak
bir liste yazabilirsiniz. İlki en içteki çember içindir, sonuncusu da ondan sonrakilerin
hepsi için geçerlidir:

```dot sample engine=twopi
graph {
  ranksep="0.8:1.6"
  root=r
  r -- a -- x
  r -- b -- y
  r -- c -- z
}
```

dot bir listenin yalnızca ilk sayısını alır.

## pad {#pad}

<KeywordFacts ids="attribute:pad" />

Çizimin çevresindeki boş yer. `"1,0.2"` örneğindeki gibi iki sayı verilirse ilki sol ve sağ,
ikincisi üst ve alt içindir.

```dot sample
digraph {
  pad=0.5; bgcolor=lightyellow
  a -> b
}
```

Grafta `margin` da yer ekler, ama o yer arka planın dışında kalır.
