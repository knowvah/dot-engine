---
description: Düğümleri aynı düzeye koyun
sourceHash: b6950caf18dda7dda8b1f8cac7a2e6c138c81336ecbbdfa0b6b2c771919ed379
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Sıralar

dot her düğümü, sıra denen bir düzeye koyar. Bir kenar kendi sırasından daha aşağıdaki bir
sıraya gider. Bu özniteliklerle bir düğümün nereye gideceğini değiştirebilirsiniz.

```dot sample
digraph {
  idea -> plan -> work -> test
  idea -> budget
  { rank=same; work; budget }
}
```

## rank {#rank}

<KeywordFacts ids="attribute:rank type:rankType" />

Onu, ilgili düğümleri içeren bir [alt grafa](./attributes#syntax-subgraph) yazın; `{ … }`
yeterlidir. Bir düğümde bir şey yapmaz.

- **`same`**: bu düğümler aynı sıradadır.
- **`min`**, **`max`**: ilk sırada ya da son sırada.
- **`source`**, **`sink`**: aynısı, ama başka hiçbir düğümün bulunmadığı bir sırada.

```dot sample
digraph {
  start -> a -> b
  start -> end
  { rank=sink; end }
}
```

Düğümlerden ikisi farklı kümelerdeyse [`newrank`](#newrank) özniteliğini de ayarlayın.

## constraint {#constraint}

<KeywordFacts ids="attribute:constraint" />

`false` ile kenar çizilir ama sıraları belirlemez. Bu olmasaydı burada `c`, `b`'nin altında
olurdu:

```dot sample
digraph {
  a -> b
  a -> c
  b -> c [constraint=false]
}
```

## newrank {#newrank}

<KeywordFacts ids="attribute:newrank" />

Varsayılan olarak dot her kümenin sıralarını kendi başına bulur. İki kümenin düğümlerini
içeren bir `rank=same` o zaman bir düğümü kümesinin dışına çeker. `newrank=true` ile sıraları
bütün graf için bir kerede bulur ve düğümler içeride kalır.

```dot sample
digraph {
  newrank=true
  subgraph cluster_x { a -> b }
  subgraph cluster_y { c -> d }
  { rank=same; b; c }
}
```

## TBbalance {#tbbalance}

<KeywordFacts ids="attribute:TBbalance" />

Seçeneği olan bir düğümün nereye konacağı. `min` ile, hiçbir kenarın ulaşmadığı bir düğüm
ilk sıraya gider. `max` ile, hiçbir kenarın çıkmadığı bir düğüm son sıraya gider.

```dot sample
digraph {
  TBbalance=max
  a -> b -> c
  a -> x
}
```

*Bu sayfanın bazı bölümleri, [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/) lisansıyla
sunulan [Graphviz belgelerinden](https://graphviz.org/docs/attr-types/rankType/)
uyarlanmıştır.*
