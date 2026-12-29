---
description: Adı olmayan bir çokgen çizin
sourceHash: 5e20493d72f14be25463fb37ceb0e16b08bd3a2efbae2dccbfcd880552fb3090
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Kendi çokgenleriniz

[Adlandırılmış şekillerin](./shapes) hiçbiri işinizi görmüyorsa `shape=polygon` ayarlayın
ve kaç kenar istediğinizi söyleyin. Ayrıca onu yana yatırabilir, bir ucunu daraltabilir
veya döndürebilirsiniz.

```dot sample
graph {
  node [shape=polygon, height=0.8]
  a [sides=9]
  b [sides=6, distortion=0.6]
  c [sides=5, skew=0.5]
}
```

Bu ayarlardan üçü, yani `sides`, `skew` ve `distortion`, **yalnızca** `shape=polygon` ile
çalışır. Diğerleri şekillerin çoğunda çalışır.

## sides {#polygon}

<KeywordFacts ids="shape:polygon attribute:sides" />

Kenar sayısıdır. `0`, `1` veya `2` ile bir elips alırsınız.

```dot sample
graph {
  a [shape=polygon, sides=3]
  b [shape=polygon, sides=7]
  c [shape=polygon, sides=10]
}
```

## skew {#skew}

<KeywordFacts ids="attribute:skew" />

Çokgeni yana yatırır: pozitif bir sayıyla sağa, negatif bir sayıyla sola.

```dot sample
graph {
  node [shape=polygon, height=0.8]
  a [skew=0.5]
  b [skew=-0.5]
}
```

## distortion {#distortion}

<KeywordFacts ids="attribute:distortion" />

Bir ucu diğerinden daha geniş yapar: pozitif bir sayıyla üstü, negatif bir sayıyla altı.

```dot sample
graph {
  node [shape=polygon, height=0.8]
  a [distortion=0.5]
  b [distortion=-0.5]
}
```

## orientation {#orientation}

<KeywordFacts ids="attribute:orientation" />

Bir düğümü derece cinsinden, saat yönünün tersine döndürür. Metin düz kalır. `star`,
`cylinder`, `plaintext` ve kayıtlar için hiçbir şey yapmaz; çember veya elips için de
yapmaz.

```dot sample
graph {
  node [shape=house]
  a [orientation=90]
  b [orientation=180]
}
```

**Grafta** aynı ad başka bir iş yapar: `orientation=landscape` tüm çizimi 90 derece
döndürür. `l` ile başlayan her değer bunu yapar.

## regular {#regular}

<KeywordFacts ids="attribute:regular" />

Tüm kenarları eşit uzunlukta yapar. Düğüm, genişliği kadar yüksek olur.

```dot sample
graph {
  node [shape=polygon, sides=5, height=1]
  a [label="any"]
  b [label="regular", regular=true]
}
```

`regular=true` ile dikdörtgen bir kare, elips ise bir çember olur.

## peripheries {#peripheries}

<KeywordFacts ids="attribute:peripheries" />

Dış çizgi sayısıdır. `0` dış çizgiyi kaldırır.

```dot sample
graph {
  a [shape=box, peripheries=3]
  b [peripheries=2]
  c [peripheries=0]
}
```

Bir kümenin tek bir dış çizgisi olabilir veya hiç olmayabilir; daha büyük bir sayı yine bir
tane çizer. Kayıtlarda ise her zaman bir tane vardır.

*Bu sayfanın bazı bölümleri, [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/) lisansıyla
sunulan [Graphviz belgelerinden](https://graphviz.org/doc/info/shapes.html) uyarlanmıştır.*
