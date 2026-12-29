---
description: Bir özniteliği tek bir şeyde veya ardından gelen her şeyde ayarlayın
sourceHash: 3b67082eb8ac1e44756f6259cb56f39b4cb3cad3efbf416f5dccd0e174d71ff4
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Öznitelikleri ayarlama

Bir grafın görünümüyle ilgili her şey bir özniteliktir: bir ad ve bir değer. Bunu tek bir
düğümde veya kenarda, ardından gelenlerin tümünde ya da grafın tamamında ayarlayabilirsiniz.

```dot sample
digraph {
  rankdir=LR
  node [shape=box]
  a -> b [color=red]
  b [color=blue]
}
```

Graphviz'in bilmediği bir öznitelik, uyarı verilmeden yok sayılır. Hiçbir şey olmuyorsa
yazımı denetleyin. Öznitelik adları büyük/küçük harfe duyarlıdır: `color` çalışır, `Color`
çalışmaz.

## Tek bir düğümde veya kenarda {#syntax-attribute-list}

<KeywordFacts ids="syntax:attribute-list" />

Öznitelikleri, düğümün veya kenarın ardından köşeli ayraç içine koyun. Aralarına virgül,
noktalı virgül veya yalnızca bir boşluk gelir.

```dot sample
digraph {
  a [shape=box, color=red]
  a -> b [style=dashed]
}
```

Aynı özniteliği iki kez ayarlarsanız sonuncusu geçerli olur.

## Birkaç liste {#syntax-multiple-attribute-lists}

<KeywordFacts ids="syntax:multiple-attribute-lists" />

Arka arkaya gelen listeler, tek bir uzun listeyle aynı işi görür. DOT yazan programlar bunu
daha kolay bulur.

```dot sample
digraph {
  a [shape=box] [color=red]
}
```

## Ardından gelen her şeyde {#syntax-graph-attributes}

<KeywordFacts ids="syntax:graph-attributes" />

`node [ … ]` tüm düğümlerin, `edge [ … ]` tüm kenarların, `graph [ … ]` ise grafın ve
kümelerinin özniteliklerini ayarlar.

Bunlar **o satırdan itibaren** geçerlidir. Zaten var olan düğümler ve kenarlar değişmez.
Burada `a` satırdan önce oluşturulur ve olduğu gibi kalır.

```dot sample
digraph {
  a
  node [shape=box]
  edge [color=red]
  a -> b -> c
}
```

Tek bir düğümde veya kenarda ayarladığınız değer, tümü için ayarladığınızdan önce gelir.

## Grafın kendisinde {#syntax-graph-assignment}

<KeywordFacts ids="syntax:graph-assignment" />

Ayraçsız yazılan bir öznitelik grafa ya da onu içinde yazdığınız kümeye aittir.

```dot sample
digraph {
  bgcolor=lightyellow
  a -> b
}
```

Bir küme, küme başladığı sırada grafın sahip olduğu öznitelikleri devralır. Bu yüzden en
üstteki `color=red`, altındaki kümelerin kenarlıklarını da renklendirir.

## Yalnızca bir bölümde {#syntax-subgraph}

<KeywordFacts ids="syntax:subgraph" />

Bir `subgraph` içinde tümü için ayarladıklarınız, onun kapanış ayracında sona erer. Bazı
düğümlere stil vermek için bunu kullanın. [Küme](./clusters) olmadığı sürece kendisi hiçbir
şey çizmez.

```dot sample
digraph {
  subgraph {
    node [shape=box]
    a; b
  }
  a -> c
  b -> c
}
```

`subgraph` sözcüğü ve ad isteğe bağlıdır: `{ node [shape=box]; a; b }` aynı işi görür. Zaten
var olan bir düğümü bir alt grafta yeniden yazdığınızda düğüm görünümünü korur.

## Evet veya hayır {#type-bool}

<KeywordFacts ids="type:bool" />

Açık veya kapalı olan öznitelikler `true` ve `false` alır. `yes`, `no` ve tam sayılar da
çalışır; burada `0` kapalıdır. `on` gibi başka her şey `false` sayılır.

```dot sample
digraph {
  node [shape=box, height=1]
  a [regular=true]
  b [regular=false]
}
```

*Bu sayfanın bazı bölümleri, [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/) lisansıyla
sunulan [Graphviz belgelerinden](https://graphviz.org/doc/info/lang.html) uyarlanmıştır.*
