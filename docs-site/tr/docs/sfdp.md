---
description: Binlerce düğüm çizin
sourceHash: 99854d89f4395cd0fd9bb8e760fdf01b51ebae518f342e2bed6018c5f8f2e01c
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# sfdp: büyük graflar

sfdp fdp gibi çalışır, ama önce daha basit bir graf çizer, sonra geri kalanını doldurur. Bu
onu hızlı yapar. Kümelerin çerçevelerini çizmez.

## sfdp {#sfdp}

<KeywordFacts ids="engine:sfdp" />

```dot sample engine=sfdp
graph {
  node [shape=point]
  a -- { b c d e }
  b -- { f g h }
  c -- { i j k }
  d -- { l m n }
}
```

Büyük graflar için [`point`](./shapes#point) gibi küçük düğümler kullanın, etiket de
kullanmayın. Sayılardaki küçük farklar çizimi döndürebilir ya da aynalayabilir, bu yüzden
Graphviz'inkinden farklı görünebilir.

Kenarların uzunluğu olan [`K`](./fdp#k) burada da çalışır.

## repulsiveforce {#repulsiveforce}

<KeywordFacts ids="attribute:repulsiveforce" />

Birbirinden uzak düğümlerin birbirini ne kadar güçlü ittiği. Daha büyük bir sayı çizimi daha
az geniş yapar.

```dot sample engine=sfdp
graph {
  repulsiveforce=3
  a -- b -- c -- d -- a
  a -- e -- f -- c
  b -- g
}
```

## smoothing {#smoothing}

<KeywordFacts ids="attribute:smoothing type:smoothType" />

Sonda düğümleri bir kez daha hareket ettirir, böylece daha eşit dağılırlar. Değerler bunu
yapmanın farklı yollarıdır; hangisinin en iyi göründüğünü deneyin.

```dot sample engine=sfdp
graph {
  smoothing=spring
  a -- b -- c -- d -- a
  a -- e -- f -- c
  b -- g
}
```

## beautify {#beautify}

<KeywordFacts ids="attribute:beautify" />

Bir merkeze asılı düğümleri onun çevresinde eşit aralıklı bir çembere koyar.

```dot sample engine=sfdp
graph {
  beautify=true
  node [shape=circle]
  a -- { b c d e f g h i }
}
```

## rotation {#rotation}

<KeywordFacts ids="attribute:rotation" />

Bitmiş çizimi, derece cinsinden saat yönünün tersine döndürür. Metin dik kalır.

```dot sample engine=sfdp
graph {
  rotation=90
  a -- b -- c -- a
  c -- d
}
```

## quadtree {#quadtree}

<KeywordFacts ids="attribute:quadtree type:quadType" />

Birbirinden uzak düğümler arasındaki kuvvetleri ne kadar kesin topladığı. `fast` daha hızlı
ve daha az kesindir, `none` her çifti sayar ve yavaştır.

```dot sample engine=sfdp
graph {
  quadtree=fast
  a -- b -- c -- d -- a
  a -- e -- f -- c
  b -- g
}
```

## levels {#levels}

<KeywordFacts ids="attribute:levels" />

Önce en fazla kaç daha basit graf çizdiği. Az olursa daha yavaştır.

```dot sample engine=sfdp
graph {
  levels=1
  a -- b -- c -- d -- a
  a -- e -- f -- c
  b -- g
}
```

## label_scheme {#label_scheme}

<KeywordFacts ids="attribute:label_scheme" />

Düğüm olarak çizdiğiniz kenar etiketleri içindir. Bir düğüm, adı `|edgelabel|` ile
başlıyorsa etiket sayılır. `3` ya da `4` ile, arasında durduğu iki düğümün ortasına gider.
`1` ve `2` onu yalnızca oraya doğru çeker ve çoğu kez bir şey yapmaz.

`1` ya da `3` değerini `overlap=prism` ile birlikte kullanmayın: o zaman dot-engine bir
hatayla durur, Graphviz ise çöker.

```dot sample engine=sfdp
graph {
  label_scheme=3
  a -- b -- c -- d -- a
  "|edgelabel|1" [label=x, shape=none]
  a -- "|edgelabel|1" -- c
}
```

## Daha fazlası

[Efficient and High Quality Force-Directed Graph Drawing](http://yifanhu.net/PUB/graph_draw_small.pdf)
(2005)
