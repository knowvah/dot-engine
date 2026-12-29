---
description: Düğümleri büyütün, küçültün veya hepsini aynı boyuta getirin
sourceHash: 3aa3d79247d7c646dc239fd62a198d8b8f3631743bebd4d9ac7b655154afd1d4
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Düğümlerin boyutu

Bir düğüm, metninin gerektirdiği kadar büyüktür, ama `width` ve `height` değerlerinden
küçük olmaz. Tüm düğümlere aynı boyutu vermek için bunları her metnin sığacağı kadar büyük
ayarlayın.

```dot sample
graph {
  node [shape=box, width=1.4, height=0.4]
  a
  b [label="some text"]
}
```

Boyutlar **inç** cinsindendir ve bir inç 72 puntodur. Bu, düğümler için geçerlidir;
kümelere ait bazı ayarlar punto kullanır.

## width ve height {#width}

<KeywordFacts ids="attribute:width attribute:height" />

Düğümün kapladığı en küçük boyuttur. Metni daha fazlasını gerektirdiğinde yine büyür. Küçük
bir düğüm elde etmek için metni de küçültün veya `label=""` ile metni kaldırın.

```dot sample
graph {
  a [width=2, height=1]
  b [width=0.2, height=0.2, label=""]
  c [width=0.2, label="still long"]
}
```

Çember, kare ve diğer düzgün şekiller her ikisi için de ikisinden büyük olanı kullanır.

Bir kümede yalnızca fdp'de, içinde hiçbir şey olmayan bir küme için önem taşırlar. Orada
punto cinsindendirler.

## fixedsize {#fixedsize}

<KeywordFacts ids="attribute:fixedsize" />

`true` ile düğüm, metin sığmasa bile tam olarak ayarladığınız boyuttadır. Metin bu durumda
dışarı taşar ve bir uyarı verilir.

`fixedsize=shape` ile dış çizgi de tam o boyuttadır, ancak yerleşim metin için yer bırakır. Uzun adlı küçük
simgeler için bunu kullanın. Uyarı verilmez.

```dot sample
graph {
  node [width=0.4, height=0.4]
  a [fixedsize=true, label="long text"]
  b [fixedsize=true, label="long text"]
  c [fixedsize=shape, label="long text"]
  d [fixedsize=shape, label="long text"]
}
```

## margin {#margin}

<KeywordFacts ids="attribute:margin type:addPoint" />

Metin ile dış çizgi arasındaki yerdir. Tek bir sayı tüm yanlar için geçerlidir.
`"0.5,0.1"` örneğindeki gibi iki sayı verildiğinde ilki sol ve sağ, ikincisi üst ve alt
içindir.

```dot sample
graph {
  node [shape=box]
  a [margin=0.4]
  b [margin="0.6,0"]
  c [margin=0, width=0]
}
```

Daha küçük bir kenar boşluğu yalnızca `width` ve `height` buna izin verirse görünür; `c`
bu yüzden `width=0` ayarlar.

Başka yerlerde, başka birimlerle başka bir anlama gelir:

- **Bir kümede:** düğümleri ile kenarlığı arasındaki yer, punto cinsinden. Onu yalnızca
  dot ve fdp kullanır ve yalnızca ilk sayı geçerlidir.
- **Grafta:** çizimin çevresindeki boş alan, inç cinsinden.

*Bu sayfanın bazı bölümleri, [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/) lisansıyla
sunulan [Graphviz belgelerinden](https://graphviz.org/docs/attrs/fixedsize/)
uyarlanmıştır.*
