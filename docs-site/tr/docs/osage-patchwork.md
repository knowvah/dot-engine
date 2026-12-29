---
description: Kümeleri sıkıca yerleştirin ya da bir ağaç haritası çizin
sourceHash: 00c5ba1a831c5479fa53a49a982ca8ff4d41e4e0ea632784d8f0e83857304e40
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# osage ve patchwork: dikdörtgenler

İkisi de kenarlara değil, kümelere bakar. osage düğümleri ve kümeleri yan yana koyar.
patchwork bir kareyi, alanlarını sizin seçtiğiniz dikdörtgenlerle doldurur.

## osage {#osage}

<KeywordFacts ids="engine:osage" />

```dot sample engine=osage
graph {
  subgraph cluster_x {
    label=fruit
    apple; pear; plum
  }
  subgraph cluster_y {
    label=nuts
    hazel; pecan
  }
}
```

Kenarlar çizilir, ama her şeyin üzerinden dümdüz geçer. Dikdörtgenlerin nasıl dizileceği
[`pack`](./packing#pack), [`packmode`](./packing#packmode) ve
[`sortv`](./packing#sortv) ile ayarlanır.

## patchwork {#patchwork}

<KeywordFacts ids="engine:patchwork" />

Bir ağaç haritası (treemap). `shape` değeri ne olursa olsun her düğüm bir dikdörtgendir ve
`width` ile `height` sayılmaz. Kenarlar çizilmez.

```dot sample engine=patchwork
graph {
  node [style=filled]
  rent [area=9, fillcolor=gold]
  food [area=6, fillcolor=skyblue]
  bus [area=2, fillcolor=pink]
}
```

## area {#area}

<KeywordFacts ids="attribute:area" />

Bir düğümün ötekilere göre ne kadar büyük olduğu. Bir küme için düğümlerinin alanları
toplanır; kendi `area` değeri yalnızca küme boşsa sayılır. `0` ya da daha azı ile bir düğüm
`1` alır.

```dot sample engine=patchwork
graph {
  subgraph cluster_x {
    a [area=4]
    b [area=2]
  }
  c [area=3]
}
```

## inset {#inset}

<KeywordFacts ids="attribute:inset" />

Bir kümenin kenarlığının içinde, nerede başladığını görebilmeniz için bırakılan boş yer.

```dot sample engine=patchwork
graph {
  subgraph cluster_x {
    inset=8
    a [area=4]
    b [area=2]
  }
  c [area=3]
}
```
