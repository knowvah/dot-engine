---
description: Bir ağın çizimini ayarlayın
sourceHash: cdef8494e2f4ab92fe3509d4ff0015e8fcfd9f20dc9acc2c0c10e221f7be28fe
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# neato: yaylar

neato her düğüm çiftini, aralarında bir yay varmış gibi ele alır. İki düğüm arasında ne kadar
çok kenar varsa yayları o kadar uzundur. Ardından yayların en az gerilim altında olduğu
çizimi arar.

## neato {#neato}

<KeywordFacts ids="engine:neato" />

```dot sample engine=neato
graph {
  node [shape=circle]
  a -- b -- c -- d -- a
  a -- e -- f -- c
  b -- g
}
```

Düğümler üst üste binebilir. Bunu önlemek için [`overlap=false`](./overlap) ayarlayın. Bir
kenarın ne kadar uzun olması gerektiği [`len`](./edge-length#len) ile ayarlanır.

## mode {#mode}

<KeywordFacts ids="attribute:mode" />

En iyi çizimi nasıl arayacağı.

- **`major`** olağan yoldur.
- **`KK`** daha eski ve daha yavaş bir yoldur. `Damping` yalnızca burada çalışır.
- **`sgd`** daha yeni bir yoldur.
- **`hier`**, dot'un yaptığı gibi, kenarların aşağı yukarı aşağıyı göstermesini sağlar.
- **`ipsep`**, [`diredgeconstraints`](#diredgeconstraints) içindir ve `overlap=ipsep` ile
  düğümleri birbirinden ayrı da tutabilir.

```dot sample engine=neato
digraph {
  mode=hier; levelsgap=1
  a -> b -> c -> d
  a -> d
}
```

Bilinmeyen bir değer uyarı verir ve `major` sayılır. Büyük harf önemlidir: `kk` değil,
`KK`'dir.

## model {#model}

<KeywordFacts ids="attribute:model" />

İki düğüm arasındaki uzaklığı nasıl bulacağı.

- **`shortpath`**: kenarlar üzerinden en kısa yol boyunca.
- **`circuit`**: iki düğüm arasında daha fazla yol olması, elektrik direncinde olduğu gibi,
  onları birbirine yaklaştırır.
- **`subset`**: çok komşusu olan ve bunların azı ortak olan düğümler arasındaki kenarlar daha
  uzundur.
- **`mds`**: sizin `len` değerinizi gerçek uzaklık olarak alır. Her kenarda bir tane
  olmalıdır.

```dot sample engine=neato
graph {
  model=circuit
  node [shape=circle, width=0.3]
  a -- b -- c -- d -- a
  a -- c; b -- d
  d -- e
}
```

## stresswt {#stresswt}

<KeywordFacts ids="attribute:stresswt" />

`2` ile kısa uzaklıklar uzun olanlardan daha çok önem taşır. `1` ile fark daha küçüktür.
Başka sayılar uyarı verir.

```dot sample engine=neato
graph {
  stresswt=1
  a -- b -- c -- d -- a
  a -- e -- f -- c
  b -- g
}
```

## diredgeconstraints {#diredgeconstraints}

<KeywordFacts ids="attribute:diredgeconstraints" />

`mode=ipsep` ile çalışır. `diredgeconstraints=true` ile kenarlar aşağıyı gösterir.
`diredgeconstraints=hier` ile düğümler ayrıca düzeylere konur. dot-engine'de bu değer, bir
düğümü Graphviz'deki yerinden birkaç punto uzağa koyabilir.

```dot sample engine=neato
digraph {
  mode=ipsep; overlap=ipsep
  diredgeconstraints=true
  a -> b -> c
  a -> c
}
```

## levelsgap {#levelsgap}

<KeywordFacts ids="attribute:levelsgap" />

`mode=hier` ve `diredgeconstraints` için iki düzey arasındaki en küçük uzaklık, inç
cinsinden.

```dot sample engine=neato
digraph {
  mode=hier; levelsgap=1.2
  a -> b
  a -> c
}
```

## maxiter {#maxiter}

<KeywordFacts ids="attribute:maxiter" />

En geç ne zaman duracağı. Küçük bir sayı çizimin nasıl oluştuğunu gösterir:

```dot sample engine=neato
graph {
  maxiter=1
  a -- b -- c -- d -- a
  a -- e -- f -- c
  b -- g
}
```

## epsilon {#epsilon}

<KeywordFacts ids="attribute:epsilon" />

Bir adım bundan daha küçük bir fark yarattığında durur. Daha büyük bir sayı daha hızlı ve
daha az kesindir.

```dot sample engine=neato
graph {
  epsilon=1
  a -- b -- c -- d -- a
  a -- e -- f -- c
  b -- g
}
```

## Damping {#damping}

<KeywordFacts ids="attribute:Damping" />

Bir düğümün her adımda ne kadar hareket edeceği. Yalnızca `mode=KK` için.

```dot sample engine=neato
graph {
  mode=KK; Damping=0.3
  a -- b -- c -- d -- a
  a -- e -- f -- c
  b -- g
}
```

## defaultdist {#defaultdist}

<KeywordFacts ids="attribute:defaultdist" />

Hiçbir kenarın bağlamadığı düğümler arasındaki uzaklık, inç cinsinden. Yalnızca `mode=KK`
için. Öteki kipler, bu ne derse desin, grafın parçalarını [sıkıca yerleştirir](./packing).

```dot sample engine=neato
graph {
  mode=KK; defaultdist=5
  a -- b
  c -- d
}
```

## Daha fazlası

- `mode=major` için
  [Graph Drawing by Stress Majorization](https://graphviz.org/documentation/GKN04.pdf)
  (2004)
- `mode=KK` için
  [An algorithm for drawing general undirected graphs](https://doi.org/10.1016%2F0020-0190%2889%2990102-6)
  (1989)

*Bu sayfanın bazı bölümleri, [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/) lisansıyla
sunulan [Graphviz belgelerinden](https://graphviz.org/docs/attrs/model/) uyarlanmıştır.*
