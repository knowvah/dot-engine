---
description: Konumları ve boyutları çıktıdan okuyun
sourceHash: ec24c03c92eebd1415ae38acbdbc6f3394e9b170fb126d50aba9a7a2de3bbbbd
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Yerleşimin yazdıkları

[`dot`, `xdot` ve `json`](./formats) biçimleri grafı ve yerleşimin sonuçlarını öznitelik
olarak içerir. Bunları siz ayarlamazsınız; okursunuz.

Konumlar punto cinsindendir; `0,0` sol alttadır ve `y` yukarı doğrudur. SVG ise aşağı doğru
sayar. Genişlikler ve yükseklikler inç cinsindendir.

| Öznitelik | Yazıldığı yer |
|---|---|
| [`pos`](./positions#pos) | Düğümler: merkez. Kenarlar: çizginin noktaları |
| `width`, `height` | Düğümler: yerleşimden sonraki boyut |

Bir kenarın `pos` değeri, baştaki okun sivri ucu olan `e,x,y` ya da kuyruktaki sivri uç olan
`s,x,y` ile başlayabilir. Ardından bir eğrinin noktaları gelir: başlangıç için bir tane ve her
parça için üç tane daha.

## bb {#bb}

<KeywordFacts ids="attribute:bb type:rect" />

Çizimin ya da bir kümenin çevresindeki çerçeve: sol, alt, sağ, üst. Girdide yalnızca
[`coords`](./fdp#coords) böyle bir çerçeve alır.

```dot sample engine=fdp
graph {
  subgraph cluster_x {
    coords="0,0,150,60"
    a
  }
  a -- b
}
```

## lp, lwidth ve lheight {#lp}

<KeywordFacts ids="attribute:lp attribute:lwidth attribute:lheight" />

Bir etiketin merkezi ve boyutu. Grafın, kümelerin ve kenarların etiketleri için; kenarlar için
boyut yazılmaz.

```dot sample
digraph {
  label="The graph"
  a -> b [label=step]
}
```

## xlp, head_lp ve tail_lp {#xlp}

<KeywordFacts ids="attribute:xlp attribute:head_lp attribute:tail_lp" />

Öteki etiketlerin merkezleri: bir [`xlabel`](./label-position#xlabel), bir `headlabel` ve bir
`taillabel` etiketinin.

```dot sample
digraph {
  edge [labeldistance=2.5]
  a [xlabel=outside]
  a -> b [headlabel=h, taillabel=t]
}
```

## rects {#rects}

<KeywordFacts ids="attribute:rects" />

Bir [kaydın](./records) alanlarının dikdörtgenleri, art arda, aralarında boşlukla.

```dot sample
digraph {
  a [shape=record, label="one|two|three"]
}
```

## vertices {#vertices}

<KeywordFacts ids="attribute:vertices type:pointList" />

Bir düğümün şeklinin köşeleri. Düğümlerden birinde `vertices=""` varsa Graphviz bunları her
düğüm için doldurur. dot-engine doldurmaz.

```dot sample
digraph {
  a [shape=hexagon, vertices=""]
}
```

## samplepoints {#samplepoints}

<KeywordFacts ids="attribute:samplepoints" />

Bir [görüntü haritasında](./image-maps) bir çemberin ya da elipsin yerine kaç köşe
kullanılacağı, 4'ten 60'a. Graphviz bunu `overlap=voronoi` için de kullanır; dot-engine
kullanmaz.

```dot sample
digraph {
  a [samplepoints=6,
     URL="https://example.com"]
}
```
