---
description: Halkalar ya da bir merkezin çevresinde çemberler çizin
sourceHash: 533b8800bd1266ce6cd58ffe7240fc5290c26f5144bf4288887704ae200ebd83
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# circo ve twopi: çemberler

circo halkalar çizer. twopi bir düğümü merkeze, ötekileri de onun çevresindeki çemberlere
çizer.

## circo {#circo}

<KeywordFacts ids="engine:circo" />

Grafın, düğümleri birden fazla yoldan bağlı olan her parçası bir halka olur. Örneğin
bilgisayar ağları için iyidir.

```dot sample engine=circo
graph {
  a -- b -- c -- d -- a
  d -- e -- f -- g -- d
}
```

## mindist {#mindist}

<KeywordFacts ids="attribute:mindist" />

Düğümler arasındaki en küçük uzaklık, inç cinsinden. Daha küçük bir sayı daha küçük halkalar
yapar. 0'ın altına inmeyin: o zaman dot-engine `1`, Graphviz ise `0` alır.

```dot sample engine=circo
graph {
  mindist=0.3
  a -- b -- c -- d -- e -- a
}
```

## oneblock {#oneblock}

<KeywordFacts ids="attribute:oneblock" />

Bütün düğümleri tek bir halkaya koyar.

```dot sample engine=circo
graph {
  oneblock=true
  a -- b -- c -- a
  c -- d -- e -- c
}
```

## twopi {#twopi}

<KeywordFacts ids="engine:twopi" />

Merkeze bir kenarı olan düğümler ilk çemberde, iki kenar uzaktakiler ikincide yer alır ve bu
böyle sürer. Çemberler arasındaki uzaklık [`ranksep`](./spacing#ranksep)'tir.

```dot sample engine=twopi
graph {
  a -- { b; c; d }
  b -- { e; f }
  c -- { g; h }
}
```

## root {#root}

<KeywordFacts ids="attribute:root" />

twopi için merkezdeki düğüm, circo için de başladığı düğüm. Bu olmadan motor iyi bir düğüm
arar. Grafta düğümün adını verin; bir düğümde `root=true` yazın.

```dot sample engine=twopi
graph {
  root=b
  a -- { b; c; d }
  b -- { e; f }
  c -- { g; h }
}
```

Böyle bir düğüm yoksa motor kendisi bir tane seçer. Graphviz'de twopi ayrıca bir uyarı
yazar.

## Daha fazlası

- circo için: [A Framework for Circular Drawings of Networks](https://doi.org/10.1007/3-540-46648-7_11)
  ve [Circular Drawings of Biconnected Graphs](https://doi.org/10.1007/3-540-48518-X_4)
  (1999)
- twopi için: [NicheWorks](https://doi.org/10.1080/10618600.1999.10474810) (1999)
