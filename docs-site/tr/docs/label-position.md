---
description: Çizimin üstüne bir başlık veya bir düğümün yanına etiket koyun
sourceHash: 0ee4173e5d4a4ba3d70f74ba3a2821f0141e27aa30ec425bb46212e927fec4d7
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Etiketlerin yeri

Grafın etiketi çizimin altında, bir kümeninki içinde üstte, bir düğümünki ise ortasında
durur. Hepsinin yerini değiştirebilirsiniz.

```dot sample
digraph {
  label="A title at the top"
  labelloc=t
  a -> b
  a -> c
}
```

Kenarlardaki etiketler için bkz. [Kenar etiketleri](./edge-labels).

## labelloc {#labelloc}

<KeywordFacts ids="attribute:labelloc" />

Yukarı veya aşağı: `t` üst, `b` alt, `c` ise ortadır; ortayı yalnızca düğümler
destekler. Bir düğümde etkisi, düğüm metninden yüksek olduğunda görülür.

```dot sample
digraph {
  node [shape=box, height=0.8]
  subgraph cluster_x {
    label="below"; labelloc=b
    a [labelloc=t]
    b [labelloc=b]
  }
}
```

Graf bunu önce ayarlarsa küme bunu graftan devralır.

## labeljust {#labeljust}

<KeywordFacts ids="attribute:labeljust" />

Graf ve küme etiketleri için sol veya sağ: `l`, `c` ya da `r`. Düğümde hiçbir şey yapmaz.
Düğüm için bkz. [yeni satırlar](./labels#syntax-escape-newline).

```dot sample
digraph {
  subgraph cluster_x {
    label="right"; labeljust=r
    a; b
  }
  label="left"; labeljust=l
}
```

## xlabel {#xlabel}

<KeywordFacts ids="attribute:xlabel" />

Düğümün veya kenarın **yanında** duran ikinci bir etikettir. Yerleşim bittikten sonra, yer
olan bir konuma konur, bu yüzden hiçbir şeyi yerinden oynatmaz. Tarafını seçemezsiniz.

```dot sample
digraph {
  a [xlabel="start here"]
  a -> b [xlabel="quickly"]
}
```

## forcelabels {#forcelabels}

<KeywordFacts ids="attribute:forcelabels" />

Yer olmadığında bir `xlabel` ile ne yapılacağını belirler. Varsayılan olarak yine de,
başka bir şeyin üstüne çizilir. `false` ile bir uyarı verilerek atlanır.

```dot sample
graph {
  forcelabels=false
  nodesep=0.1; ranksep=0.1
  node [shape=box]
  a -- b -- c
  d -- e -- f
  g -- h -- i
  e [xlabel="where am I?"]
}
```

Bunu görmek için `false` değerini `true` yapın.

*Bu sayfanın bazı bölümleri, [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/) lisansıyla
sunulan [Graphviz belgelerinden](https://graphviz.org/docs/attrs/labelloc/)
uyarlanmıştır.*
