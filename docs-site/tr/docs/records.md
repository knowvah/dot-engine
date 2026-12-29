---
description: Bir düğümü alanlara bölün
sourceHash: 2fd9f121a52e5f3d536e6cc638f4250445a460ec11453834123d6150ccc7c8a0
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Kayıtlar

Kayıt, alanlara bölünmüş bir dikdörtgendir; alanların tümü tek bir etikette yazılır. Yazması
kısadır; bu da onu basit tablolar ve veri yapıları için uygun kılar.

```dot sample
digraph {
  node [shape=record]
  a [label="<data> 7 | <next>"]
  b [label="<data> 9 | <next>"]
  a:next -> b:data
}
```

Tek tek alanlarda renk, kenarlık veya metin stili için bunun yerine bir
[tablo](./html-tables) kullanın. Tablo, bir kaydın yapabildiği her şeyi ve daha fazlasını
yapar.

## record ve Mrecord {#record}

<KeywordFacts ids="shape:record shape:Mrecord" />

İkisi yalnızca köşelerde farklılaşır; `Mrecord` içinde köşeler yuvarlaktır.

```dot sample
graph {
  a [shape=record, label="one | two"]
  b [shape=Mrecord, label="one | two"]
}
```

Kayıt her zaman bu dikdörtgendir. `sides`, `peripheries` ve diğer
[çokgen ayarları](./polygons) hiçbir şey yapmaz.

## Alanlar {#syntax-record-fields}

<KeywordFacts ids="syntax:record-fields" />

- `|` iki alanı ayırır.
- `{ … }` yönü çevirir. Yan yana duran alanlar üst üste gelir, üst üste duranlar da yan
  yana. Süslü ayraçları iç içe koyabilirsiniz.
- Bir alanın başındaki `<name>`, alana bir ad verir. Kenarlar bu durumda ona `node:name`
  biçiminde gidebilir. Ad görünmez.

```dot sample
digraph {
  node [shape=record]
  a [label="left | {top | middle |
     {x | <y> y}} | right"]
  a:y -> b
}
```

[`rankdir=LR`](./direction) ile her şey döner: alanlar üst üste başlar.

`| { } < >` karakterlerinden birini metin olarak yazmak için önüne `\` koyun. Her birinin
önünde `\` olmadığı sürece birkaç boşluk tek boşluk sayılır. Bir süslü ayraç eksikse bir
hata oluşur ve düğüm bunun yerine adını gösterir. Bu durumda Graphviz'in `dot` komutu
hiçbir şey çizmez.

*Bu sayfanın bazı bölümleri, [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/) lisansıyla
sunulan [Graphviz belgelerinden](https://graphviz.org/doc/info/shapes.html#record)
uyarlanmıştır.*
