---
description: Bir rengi adlandırın
sourceHash: 9741cace843c1dd5cb9f140467d673bc24b2383278464cf3d87e81f9eb20f4c2
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Renkler

Her renk aynı biçimlerde yazılabilir: adıyla, kırmızı, yeşil ve mavi olarak ya da ton,
doygunluk ve parlaklık olarak.

```dot sample
digraph {
  node [penwidth=2]
  a [color=crimson]
  b [color="#2e8b57"]
  c [color="0.6 0.9 0.8"]
}
```

| Renklendirmek için | Kullanın |
|---|---|
| Çizgiler ve oklar | [`color`](#color) |
| Bir düğümün ya da kümenin içi | [`fillcolor`](./fills#fillcolor) |
| Arka plan | [`bgcolor`](./fills#bgcolor) |
| Metin | [`fontcolor`](./fonts#fontcolor) |

Bilmediği bir renk için dot-engine siyah kullanır ve bir uyarı yazar.

## color {#color}

<KeywordFacts ids="attribute:color type:color" />

Çizgilerin rengi: bir düğümün ya da kümenin dış çizgisi, bir kenarın da çizgisi ve oku.
`fillcolor` yoksa dolu bir şekil de onu alır.

```dot sample
digraph {
  a [color=blue, fontcolor=blue]
  b [color=orange, style=filled]
  a -> b [color=red]
}
```

Bir kenarın [birkaç rengi](./parallel-edges#parallel) olabilir. Bir düğüm ya da küme için bir
listenin yalnızca ilki geçerlidir.

## pencolor {#pencolor}

<KeywordFacts ids="attribute:pencolor" />

Bir kümenin dış çizgisi, `color` değerinden başka bir renk olması gerekiyorsa. `color`,
`style=filled` olan bir kümeyi de doldurduğu için vardır.

```dot sample
digraph {
  subgraph cluster_x {
    style=filled; color=lightblue
    pencolor=navy
    a -> b
  }
}
```

## Kırmızı, yeşil, mavi {#rgb}

<KeywordFacts ids="color:rgb color:rgba" />

CSS'teki gibi: `#` ve kırmızı, yeşil, mavi için ikişer basamak, `00` ile `ff` arasında.
Kısa biçim `#f80` de olur. İki basamak daha opaklıktır: `80` yarı saydamdır. Bütün grafın
arka planında opaklık yitirilir.

```dot sample
graph {
  node [style=filled]
  a [fillcolor="#ff8c00"]
  b [fillcolor="#ff8c0080"]
}
```

Tırnak kullanın, çünkü `#` tırnaksız bir adda kullanılamaz.

## Ton, doygunluk, parlaklık {#hsv}

<KeywordFacts ids="color:hsv" />

0 ile 1 arasında, aralarında boşluk ya da virgül olan üç sayı. Renkleri bir program
seçtiğinde bu kullanışlıdır: gökkuşağını dolaşmak için yalnızca ilk sayıyı değiştirin.

```dot sample
graph {
  node [style=filled]
  a [fillcolor="0.0 0.4 1"]
  b [fillcolor="0.3 0.4 1"]
  c [fillcolor="0.6 0.4 1"]
}
```

## transparent {#transparent}

<KeywordFacts ids="color:transparent" />

Hiç renk yok: arkasında ne varsa onu görürsünüz. `none` aynı anlama gelir.

```dot sample
digraph {
  bgcolor=lightyellow
  a [color=transparent]
  a -> b
}
```

Bir grafın arka planı beyazdır. Onu başka renkte bir sayfaya koymak için
`bgcolor=transparent` kullanın.

## Adlar {#x11}

<KeywordFacts ids="color:x11 color:svg" />

İki ad listesi vardır. Başkalarını istemedikçe **X11** adlarını alırsınız; onda `gray50` ve
`blue3` gibi numaralı tonlar vardır. **SVG**, CSS adlarını taşır. Küçük ve büyük harfler
aynıdır, ama boşluk kullanılamaz.

Bir liste seçmek için başına `/svg/` ya da `/x11/` yazın. Beş ad ikisinde de vardır, ama
başka bir renkle: `gray`, `grey`, `green`, `maroon` ve `purple`.

```dot sample
graph {
  node [style=filled, fontcolor=white]
  "X11" [fillcolor="/x11/purple"]
  "SVG" [fillcolor="/svg/purple"]
}
```

Başlarında liste yoksa bu beşi SVG'ye adıyla yazılır, bu yüzden tarayıcı CSS rengini
gösterir. Graphviz'de de böyledir.

*Bu sayfanın bazı bölümleri, [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/) lisansıyla
sunulan [Graphviz belgelerinden](https://graphviz.org/docs/attr-types/color/)
uyarlanmıştır.*
