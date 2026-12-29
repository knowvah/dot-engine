---
description: Çizimi bir alana sığdırın
sourceHash: b567bb6738ae9df8c0d1083f03d19f0ab3a00085626dc2aa932dc14e91c99000
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Çizimin boyutu

Çizim, yerleşimin gerektirdiği kadar büyüktür. Bir web sayfasında çoğu kez onu öyle bırakıp
SVG'nin boyutunu CSS'te ayarlamak en kolayıdır: bir SVG ölçeklenebilir.

```dot sample
digraph {
  size="1.5,1.5"
  a -> b -> c
  a -> c
}
```

## size {#size}

<KeywordFacts ids="attribute:size" />

En büyük genişlik ve yükseklik, inç cinsinden. Bundan büyük bir çizim, metniyle birlikte
bütün olarak küçültülür. Tek bir sayı ikisi için de geçerlidir.

Daha küçük bir çizim, sonunda `!` yoksa olduğu gibi kalır. Varsa ikisinden birine ulaşılana
kadar büyür:

```dot sample
digraph {
  size="2.5!"
  a -> b
}
```

## ratio {#ratio}

<KeywordFacts ids="attribute:ratio" />

Yüksekliğin genişliğe bölümü. Bir sayı, çizim o şekli alana kadar düğümleri birbirinden
ayırır. Düğümlerin kendisi büyümez.

```dot sample
digraph {
  ratio=0.5
  a -> b
  a -> c
}
```

Bir [`size`](#size) gerektiren birkaç sözcük de vardır:

- **`fill`** çizim `size` şeklini alana kadar düğümleri birbirinden ayırır.
- **`expand`** bunu yalnızca çizim `size`'dan küçükse yapar ve onu doldurur. dot'ta
  dot-engine bunu henüz yapmaz; Graphviz yapar.
- **`compress`** ve **`auto`** `size`'dan büyük çizimler içindir ve seyrek olarak bir şey
  değiştirir.

## viewport {#viewport}

<KeywordFacts ids="attribute:viewport type:viewPort" />

Çizimin yalnızca bir parçasını gösterir. Değer `"width,height,zoom,centre"` biçimindedir.
Genişlik ve yükseklik sonucunkilerdir, punto cinsinden. Merkez, tek tırnak içinde bir düğümün
adı ya da iki sayıdır. Son ikisi olmadan yakınlaştırma yoktur ve merkez çizimin merkezidir.

```dot sample
digraph {
  viewport="110,90,1.5,'b'"
  a -> b -> c
  b -> d
}
```

## dpi ve resolution {#dpi}

<KeywordFacts ids="attribute:dpi attribute:resolution" />

Tek bir şeyin iki adı: bir inçte kaç piksel olduğu. `144` ile SVG iki kat büyük olur. İkisini
de ayarlarsanız `dpi` geçerlidir.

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

Her düğümün genişliğini ve yüksekliğini bu sayının bir katına yukarı yuvarlar, inç cinsinden.
Etiketleri aşağı yukarı aynı uzunlukta olan düğümler böylece aynı boyutta olur.

```dot sample
digraph {
  quantum=0.5
  node [shape=box]
  "one" -> "eleven"
  "one" -> "a hundred"
}
```

*Bu sayfanın bazı bölümleri, [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/) lisansıyla
sunulan [Graphviz belgelerinden](https://graphviz.org/docs/attrs/ratio/) uyarlanmıştır.*
