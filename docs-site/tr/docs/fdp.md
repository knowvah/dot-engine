---
description: Kümeleri olan bir ağ çizin
sourceHash: 3ad588b3f0e8b6b30c09d2c0013a6809d4e70ab8684d7cae42a4ca66fb686d57
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# fdp: kümeli yaylar

fdp düğümleri kenarlar boyunca birbirine çeker ve ötekilerin hepsini birbirinden iter.
Ağlara yönelik motorlar arasında [kümeleri](./clusters) bir arada tutan tek motor odur.

## fdp {#fdp}

<KeywordFacts ids="engine:fdp" />

```dot sample engine=fdp
graph {
  subgraph cluster_a { a -- b -- c }
  subgraph cluster_b { d -- e }
  c -- d
}
```

Düğümler çakışmaz. fdp'de bir kenar [bir kümede de bitebilir](./cluster-edges).

## K {#k}

<KeywordFacts ids="attribute:K" />

Kendi [`len`](./edge-length#len) değeri olmayan bir kenarın sahip olması gereken uzunluk,
inç cinsinden. Daha büyük bir `K` bütün düğümleri de birbirinden daha çok iter, böylece öteki
kenarlar da uzar. Bütün graf içindir; bir kümede bir şey yapmaz.

```dot sample engine=fdp
graph {
  K=0.8
  a -- b -- c -- a
  c -- d
}
```

## T0 {#t0}

<KeywordFacts ids="attribute:T0" />

Bir düğümün ilk adımda ne kadar uzağa gidebileceği. Bir şey soğurken olduğu gibi her adımda
azalır. Bir çizim karışık görünüyorsa daha büyük bir sayı deneyin.

```dot sample engine=fdp
graph {
  T0=3
  a -- b -- c -- d -- a
  a -- e -- f -- c
}
```

Adım sayısı olan [`maxiter`](./neato#maxiter) fdp'de de çalışır.

## coords {#coords}

<KeywordFacts ids="attribute:coords" />

Bir kümenin çerçevesini sabitler: sol, alt, sağ ve üst, punto cinsinden.

```dot sample engine=fdp
graph {
  subgraph cluster_a {
    coords="0,0,200,60"
    a; b
  }
  a -- c
}
```

## Daha fazlası

[Graph Drawing by Force-Directed Placement](https://doi.org/10.1002/spe.4380211102)
(1991)
