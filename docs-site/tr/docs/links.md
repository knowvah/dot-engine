---
description: Düğümleri ve kenarları tıklanabilir yapın
sourceHash: 7cca036ed81975f78442c29cdf054e8f1ade906525ced57ffb1603b2f3e74bb0
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Bağlantılar ve ipuçları

Düğümler, kenarlar, kümeler ve çizimin tamamı bağlantı olabilir ve işaretçi üzerlerine
geldiğinde bir metin gösterebilir.

```dot sample
digraph {
  node [target=_blank]
  a [URL="https://example.com/a",
     tooltip="Open the page of a"]
  a -> b [tooltip="from a to b"]
}
```

Tarayıcı bu bağlantıları yalnızca SVG sayfanın bir parçasıysa veya tek başına açılmışsa
izler. `<img>` içinde hiçbir şey yapmazlar; orada bir
[görüntü haritası](./image-maps) kullanın.

Bir bağlantı SVG'ye olduğu gibi yazılır; `javascript:` ile başlayan da. Graf başkasından
geliyorsa SVG'yi göstermeden önce temizleyin. `renderSvgInto`
[bunu kendiliğinden yapar](/tr/guide/browser).

## URL ve href {#url}

<KeywordFacts ids="attribute:URL attribute:href" />

Aynı şeyin iki adıdır. İkisi de varsa `href` geçerlidir. Adreste `\N` düğümün adı, `\T` ve
`\H` ise bir kenarın iki ucudur.

```dot sample
digraph {
  node [URL="https://example.com/\N"]
  a -> b
  b -> c [label=more,
    href="https://example.com/\T-\H"]
}
```

Kenarda bağlantı hem çizginin hem de tüm etiketlerinin üzerindedir.

## tooltip {#tooltip}

<KeywordFacts ids="attribute:tooltip" />

İşaretçi bir şeyin üzerinde durduğunda beliren metindir. Bağlantı olmadan da çalışır.
`tooltip` verilmemiş bir bağlantı etiketi gösterir.

```dot sample
digraph {
  a [tooltip="The start"]
  a -> b [tooltip="A step"]
}
```

## target {#target}

<KeywordFacts ids="attribute:target" />

Bağlantının nerede açılacağını belirler. `_blank` yeni bir sekmedir. Bağlantı olmadan
hiçbir şey yapmaz.

```dot sample
digraph {
  a [URL="https://example.com",
     target=_blank]
}
```

## Bir kenarın parçaları {#edge-parts}

Bir kenarın her biri bağlantı olabilen dört parçası vardır: çizgi, etiketi ve iki
ucundaki etiketler. Bir parça için ayarlamadığınız değerler `URL`, `tooltip` ve `target`
özniteliklerinden gelir.

### Çizgi {#edgeurl}

<KeywordFacts ids="attribute:edgeURL attribute:edgehref attribute:edgetooltip attribute:edgetarget" />

```dot sample
digraph {
  a -> b [label=both,
    edgeURL="https://example.com/line",
    edgetooltip="The line",
    edgetarget=_blank]
  b -> c [edgehref="https://example.com"]
}
```

### Etiket {#labelurl}

<KeywordFacts ids="attribute:labelURL attribute:labelhref attribute:labeltooltip attribute:labeltarget" />

```dot sample
digraph {
  a -> b [label=one,
    labelURL="https://example.com/label",
    labeltooltip="The label",
    labeltarget=_blank]
  b -> c [label=two,
    labelhref="https://example.com"]
}
```

### Baş {#headurl}

<KeywordFacts ids="attribute:headURL attribute:headhref attribute:headtooltip attribute:headtarget" />

Bunlar [`headlabel`](./edge-labels#headlabel) içindir. O olmadan tıklanacak bir şey yoktur.

```dot sample
digraph {
  edge [labeldistance=2.5]
  a -> b [headlabel=in,
    headURL="https://example.com/head",
    headtooltip="The head",
    headtarget=_blank]
  b -> c [headlabel=in,
    headhref="https://example.com"]
}
```

### Kuyruk {#tailurl}

<KeywordFacts ids="attribute:tailURL attribute:tailhref attribute:tailtooltip attribute:tailtarget" />

Aynısı `taillabel` için.

```dot sample
digraph {
  edge [labeldistance=2.5 labelangle=-45]
  a -> b [taillabel=out,
    tailURL="https://example.com/tail",
    tailtooltip="The tail",
    tailtarget=_blank]
  b -> c [taillabel=out,
    tailhref="https://example.com"]
}
```
