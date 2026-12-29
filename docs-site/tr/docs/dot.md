---
description: Düzeyli bir çizimi ayarlayın
sourceHash: bbf55296d11e6635a03859c95f75117a13ecb28940cc16ce8d648dbc8d71461f
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# dot: düzeyler

dot düğümleri, kenarlar aynı yönü gösterecek biçimde düzeylere koyar. Dört adımda çalışır:
her düğümün [sırasını](./ranks) bulur, her sıranın içindeki
[sıralamayı](./node-order) bulur, konumları belirler ve kenarları çizer.

## dot {#dot}

<KeywordFacts ids="engine:dot" />

```dot sample
digraph {
  plan -> { build; write }
  build -> test -> ship
  write -> ship
}
```

İlk değiştirmek isteyeceğiniz şeyler şu sayfalardadır: [Yön](./direction),
[Sıralar](./ranks), [Aralıklar](./spacing) ve
[Kenar yönlendirme](./routing). Aşağıdaki ayarlar dot'un ne kadar uğraşacağını söyler.
Onlara seyrek gerek duyarsınız.

## mclimit {#mclimit}

<KeywordFacts ids="attribute:mclimit" />

dot'un az kesişmeli bir sıralamayı ne kadar süre arayacağı. `2` ile iki kat uzun süre
dener, küçük bir sayı ile de erken durur:

```dot sample
digraph {
  mclimit=0.01
  e -> g; b -> g; f -> h
  d -> f; e -> h; b -> h
}
```

## remincross {#remincross}

<KeywordFacts ids="attribute:remincross" />

dot önce her kümenin düğümlerini sıralar, sonra bütün grafın üzerinden bir kez daha geçer.
`false` ile ikinci kısmı atlar.

```dot sample
digraph {
  remincross=false
  subgraph cluster_x { a; c; e }
  subgraph cluster_y { b; d; f }
  a -> h; g -> h; a -> g
  c -> h; b -> g
}
```

## searchsize {#searchsize}

<KeywordFacts ids="attribute:searchsize" />

dot sıraları ve konumları küçük adımlarla iyileştirir. Bu, her adımdan önce karşılaştırdığı
olasılık sayısıdır. Daha büyük bir sayı daha kısa kenarlar verebilir ve daha uzun sürer.

```dot sample
digraph {
  searchsize=1
  a -> c; a -> h; c -> h
  f -> g; d -> e; a -> g
}
```

## nslimit ve nslimit1 {#nslimit}

<KeywordFacts ids="attribute:nslimit attribute:nslimit1" />

Grafın her düğümü için en fazla adım sayısı: `nslimit` konumlar için, `nslimit1` sıralar
için. Varsayılan olarak sınır yoktur. Çok büyük bir graf fazla uzun sürüyorsa bir sınır
koyun.

```dot sample
digraph {
  nslimit=0
  b -> h; a -> d; e -> h
  b -> d; d -> e
}
```

## phase {#phase}

<KeywordFacts ids="attribute:phase" />

Bir adımdan sonra durur: `1` sıralardan sonra, `2` sıralamadan sonra, `3` konumlardan sonra.
Bu, dot'un nasıl çalıştığını görmek isteyenler içindir. `1` ve `2` ile bütün düğümler tek bir
noktada durur; `3` ile yalnızca kenarlar eksiktir.

```dot sample
digraph {
  phase=3
  a -> b
  a -> c
}
```

## Daha fazlası

Yöntem
[A Technique for Drawing Directed Graphs](https://graphviz.org/documentation/TSE93.pdf)
(1993) belgesinde anlatılır.
