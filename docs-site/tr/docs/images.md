---
description: Bir düğüme resim koyun
sourceHash: 3912bca11326a0f3e01ace40a008252be816c60515484fb77a50d91e847b1be4
---
<!-- SPDX-License-Identifier: EPL-2.0 -->
<script setup>
import '../../.vitepress/theme/sample-images';
</script>

# Düğümlerde görüntüler

Bir düğüm, üzerinde metin olsun veya olmasın, bir resim gösterebilir.

```dot sample
digraph {
  a [image="/img/key.svg", label="",
     shape=none]
  a -> login
}
```

Değer, resmin adresidir ve SVG'ye olduğu gibi yazılır. dot-engine'i kendi sayfanızda
kullanırken bilmeniz gereken iki şey vardır:

- dot-engine resmi açmaz, bu yüzden resmin ne kadar büyük olduğunu programınızın
  söylemesi gerekir. Aksi halde bir uyarı verilir ve resim gösterilmez.
- SVG'yi açan kişinin o adrese erişebilmesi gerekir.

Kılavuz ikisinin de nasıl yapılacağını gösterir: [Görseller](/tr/guide/images).

## image {#image}

<KeywordFacts ids="attribute:image" />

Düğüm, resmi sığdıracak kadar büyür ve şeklini korur. Etiket resmin üzerine çizilir;
`label=""` etiketi kaldırır. Yuvarlak bir düğümde resmin köşeleri dışarı taşar. Kayıtlar
ve noktalar resim göstermez.

```dot sample
digraph {
  a [image="/img/key.svg", shape=box]
  b [image="/img/key.svg", label=""]
}
```

Metni resmin yanına koymak için [`IMG`](./html-table-looks#img) içeren bir tablo kullanın.

## imagescale {#imagescale}

<KeywordFacts ids="attribute:imagescale" />

Daha büyük bir düğümde resme ne olacağını belirler. Varsayılan olarak resim boyutunu
korur. `true` ile, oranlarını değiştirmeden büyüyebildiği kadar büyür.

```dot sample
digraph {
  node [image="/img/key.svg", label="",
    shape=box, width=2, height=1.2]
  a
  b [imagescale=true]
}
```

Değer `width`, `height` veya `both` olduğunda yalnızca resme ayrılan alan büyür:
genişliğinde, yüksekliğinde veya ikisinde birden. SVG bir resmi esnetmez, bu yüzden resim
o alanın üstünde veya solunda kalabilir. Graphviz'de de böyledir. `true` kullanın.

[`fixedsize=true`](./node-size#fixedsize) ayarlı, fazla küçük bir düğümde resim her zaman
küçülür. `imagescale=true` ile ayrıca ortalanır.

## imagepos {#imagepos}

<KeywordFacts ids="attribute:imagepos" />

Daha büyük bir düğümde resmin nereye gideceğini belirler: üst, orta veya alt için `t`, `m`
ya da `b`, ardından sol, orta veya sağ için `l`, `c` ya da `r`.

```dot sample
digraph {
  a [image="/img/key.svg", shape=box,
     label="", imagepos=tl,
     width=2, height=1.2]
}
```

[`labelloc`](./label-position#labelloc) ile birlikte, metni resmin altına koyar:

```dot sample
digraph {
  a [image="/img/key.svg", shape=box,
     width=1.4, height=1.1,
     imagepos=tc, labelloc=b]
}
```

## imagepath {#imagepath}

<KeywordFacts ids="attribute:imagepath" />

`image` yalnızca bir dosyanın adıysa, `/` içermiyorsa, Graphviz'in resmi aradığı
dizinlerin listesidir. dot-engine hiçbir dosya açmaz, bu yüzden bu burada hiçbir şey
yapmaz: adresin tamamını `image` içine yazın.

```dot sample
digraph {
  imagepath="/img"
  a [image="/img/key.svg", label=""]
}
```

## shapefile ve custom {#shapefile}

<KeywordFacts ids="attribute:shapefile shape:custom" />

Eski yoldur. `shapefile`, resmi düğümün şekli yapar: `shape` ne derse desin, resim kadar
büyük bir dikdörtgen. `image` özniteliğinden de önce gelir.

Bunu `shape=custom` ayarlayarak yapar. Bu şekil tek başına boş bir dikdörtgendir ve bir
uyarı verilir.

```dot sample
digraph {
  a [shapefile="/img/key.svg"]
  b [shape=custom]
  a -> b
}
```

## epsf {#epsf}

<KeywordFacts ids="shape:epsf" />

PostScript biçimindeki resimler için bir şekildir. SVG bunları gösteremez, bu yüzden
düğümün olduğu yere hiçbir şey çizilmez. Kenarlar düğümün merkezine gider. Graphviz'de ise
kenarlığında biter.

```dot sample
digraph {
  a -> b
  b [shape=epsf]
}
```
