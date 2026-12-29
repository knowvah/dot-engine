---
description: Bazı düğümlerin çevresine çerçeve çizin
sourceHash: 4f103b67cadc4305b03bbde67366f31ec27c8f66f121320883bbc22d911b29ff
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Kümeler

Küme, grafın çevresinde bir çerçeve olan ve içinde oraya ait olmayan hiçbir şey bulunmayan
bir parçasıdır.

```dot sample
digraph {
  subgraph cluster_kitchen {
    label="Kitchen"; labeljust=l
    cook -> dish
    cook -> drink
  }
  order -> cook
}
```

Kümeleri şu motorlar çizer: dot, neato, fdp, osage ve patchwork. neato'da bir kümenin
düğümleri bir arada kalmaz; bunun için fdp kullanın. circo, twopi ve sfdp çerçeveleri
çizmez.

## cluster… {#syntax-cluster}

<KeywordFacts ids="syntax:cluster" />

Bir [alt graf](./attributes#syntax-subgraph), adı küçük ya da büyük harflerle `cluster` ile
başlıyorsa kümedir. Ad görünmez. Başlık için `label` ayarlayın.

```dot sample
digraph {
  subgraph cluster_a {
    label="outer"
    x
    subgraph cluster_b {
      label="inner"; y
    }
  }
}
```

- Bir küme başka bir kümenin içinde olabilir, ama iki küme bir düğümü paylaşamaz. Düğüm
  ilkinde kalır.
- Bir kenar da, yeni iseler, iki düğümünü kümeye koyar. Bu yüzden kümeden çıkan kenarları
  süslü ayraçların dışına yazın.
- dot düğümü olmayan bir kümeyi çizmez.
- Bir kenar bir kümede bitemez, yalnızca [öyleymiş gibi görünebilir](./cluster-edges).

Çerçeveyi [`style`](./line-styles#style), `color` ve
[`fillcolor`](./fills#fillcolor) ile renklendirin, içindeki yeri de
[`margin`](./node-size#margin) ile ayarlayın.

## cluster {#cluster}

<KeywordFacts ids="attribute:cluster" />

Adı ne olursa olsun bir alt grafı küme yapar. Tersini yapamaz: adı `cluster` ile başlayan
bir alt grafta `cluster=false` hiçbir şeyi değiştirmez.

```dot sample
digraph {
  subgraph team {
    cluster=true
    ann; bob
  }
  cho
}
```

## clusterrank {#clusterrank}

<KeywordFacts ids="attribute:clusterrank type:clusterMode" />

Kümeleri kapatır. `global` ve `none` aynı şeyi yapar: çerçeve gider ve düğümler artık bir
arada kalmaz.

```dot sample
digraph {
  clusterrank=none
  subgraph cluster_x { a; b }
  c
  a -> c
}
```
