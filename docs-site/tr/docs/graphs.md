---
description: Bir graf yazın ve bir DOT dosyasında neler olduğunu öğrenin
sourceHash: 87ba05371e1840a1ef8afcb33a290ff0c741745e0305b28ee9bf08f482ad4f30
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Graflar, düğümler ve kenarlar

Bir DOT dosyası tek bir grafı tanımlar. Düğümleri adlandırır ve hangilerinin birbirine
bağlı olduğunu söylersiniz. Her şeyin nereye gideceğine yerleşim motoru karar verir.

```dot sample
digraph {
  wake -> eat -> work
  work -> eat
}
```

Bir düğümü kullanmadan önce bildirmeniz gerekmez: adını yazdığınız anda var olur. Satır
sonlarının ve boşlukların bir anlamı yoktur; deyimin sonundaki noktalı virgülün de yoktur.

## Yönlü veya yönsüz {#syntax-graph}

<KeywordFacts ids="syntax:graph syntax:digraph syntax:edge-operator" />

Her dosya iki sözcükten biriyle başlar. `digraph` içinde kenarların bir yönü vardır, `->`
biçiminde yazılırlar ve bir ok ucu alırlar. `graph` içinde yönleri yoktur ve `--` biçiminde
yazılırlar.

```dot sample
digraph {
  parent -> child
}
```

```dot sample
graph {
  brother -- sister
}
```

İkisi birbirine karışmaz: `graph` içinde `->` bir hatadır, `digraph` içinde `--` de öyle.

`digraph family { … }` örneğinde olduğu gibi grafa bir ad verebilirsiniz. Ad çizimde
görünmez. Bu sözcükler büyük harfle de yazılabilir, küçük harfle de. Düğüm adlarında ise bu
böyle değildir: `a` ve `A` iki ayrı düğümdür.

## Düğümler {#syntax-node}

<KeywordFacts ids="syntax:node" />

Tek başına bir ad, bir düğümdür. Bir [etiket](./labels) vermediğiniz sürece ad, düğümün
metni de olur.

```dot sample
graph {
  apple; pear
  plum
}
```

Bir düğümün adını bir kez daha yazmak yeni bir düğüm oluşturmaz. Aynı düğümdür ve ona ekleme
yapabilirsiniz.

`node`, `edge`, `graph`, `digraph`, `subgraph` ve `strict` sözcüklerinin kendi anlamları
vardır. Birini ad olarak kullanmak için [onu tırnak içine alın](./names#syntax-quoted-string).

## Aynı anda birkaç düğüm {#syntax-node-list}

<KeywordFacts ids="syntax:node-list" />

Aralarına virgül koyarsanız, ardından gelen öznitelikler düğümlerin tümüne uygulanır.
Graphviz belgeleri bundan söz etmez.

```dot sample
graph {
  red, green, blue [shape=box]
  other
}
```

## Kenarlar {#syntax-edge}

<KeywordFacts ids="syntax:edge" />

Bir kenar iki düğümü birleştirir. Onu iki kez yazmak iki kez çizer; `strict` bunu önler.
Bir kenar aynı düğümde başlayıp bitebilir de.

```dot sample
digraph {
  a -> b
  a -> b
  b -> b
}
```

## Zincirler {#syntax-edge-chain}

<KeywordFacts ids="syntax:edge-chain" />

Her ikisinin arasında bir işleç bulunan bir düğüm dizisi, kenarların tümünü tek bir deyimde
oluşturur. Sondaki öznitelikler zincirdeki her kenara uygulanır.

```dot sample
digraph {
  a -> b -> c [color=red]
}
```

## Gruplar {#syntax-node-group}

<KeywordFacts ids="syntax:node-group" />

Süslü ayraçlar, içlerindeki her düğümün yerine geçer. Bir gruptan bir gruba giden kenar,
birinin her düğümünü diğerinin her düğümüne bağlar.

```dot sample
digraph {
  start -> { left; right }
  { left; right } -> end
}
```

## strict {#syntax-strict}

<KeywordFacts ids="syntax:strict" />

İki düğüm arasında, her yönde bir kenara izin verir. Kenarı yeniden yazdığınızda
öznitelikleri, zaten var olan kenara gider. Bu, dosyayı bir program yazıyorsa ve kendini
yineleyebiliyorsa işe yarar.

```dot sample
strict digraph {
  a -> b [label="first"]
  a -> b [color=red]
  b -> a
}
```

## Boş graf {#syntax-empty-graph}

<KeywordFacts ids="syntax:empty-graph" />

İçinde hiçbir şey olmayan bir grafa izin verilir. Çizim de boştur. Başlamak için süslü
ayraçların arasına bir ad yazın.

```dot sample
graph {
}
```

*Bu sayfanın bazı bölümleri, [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/) lisansıyla
sunulan [Graphviz belgelerinden](https://graphviz.org/doc/info/lang.html) uyarlanmıştır.*
