---
description: Yazı tipini, boyutunu ve rengini değiştirin
sourceHash: 122c28a86648d4e15d73bea3a89ebeb0371d4733b54af770b15c0460da2e9e14
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Yazı tipleri

Siz aksini söylemediğiniz sürece metin siyahtır, 14 punto yüksekliğindedir ve Times ile
yazılır.

```dot sample
digraph {
  node [fontname=Helvetica, fontsize=12]
  a -> b
  b [fontcolor=red]
}
```

Graf, düğümler ve kenarlar birbirinden ayrı ayarlanır. Her yerde tek bir yazı tipi
kullanmak için onu üç kez ayarlayın:

```dot sample
digraph {
  graph [fontname="Courier"]
  node [fontname="Courier"]
  edge [fontname="Courier"]
  label="all the same"
  a -> b [label="yes"]
}
```

Bir etiketin yalnızca bir bölümünü değiştirmek için bkz.
[HTML benzeri metin](./html-text#font).

## fontname {#fontname}

<KeywordFacts ids="attribute:fontname" />

Bir yazı tipinin adıdır. Yazı tipi çizimin parçası değildir: çizime bakan kişide o yazı
tipi olmalıdır, yoksa başka birini görür. Bir liste için CSS'teki gibi adların arasına
virgül koyun. Mevcut olan ilki kullanılır.

```dot sample
digraph {
  a [fontname="Helvetica"]
  b [fontname="Helvetica-Bold"]
  c [fontname="Georgia,serif"]
}
```

Kısa çizgiden sonra `Bold`, `Italic` ve `Oblique`, her PostScript yazıcısında bulunan yazı
tiplerinde çalışır: Times, Helvetica ve Courier bunlar arasındadır. Diğer yazı tipleri
için `<B>` veya `<I>` içeren bir [HTML benzeri etiket](./html-text) kullanın.

Düğümlerin boyutu, metnin o yazı tipindeki genişliğine göre belirlenir. dot-engine'in bunu
nasıl ölçtüğü [Metin ölçümü](/tr/guide/text-measurement) sayfasında anlatılır.

## fontsize {#fontsize}

<KeywordFacts ids="attribute:fontsize" />

Punto cinsinden boyuttur. Düğümler onunla birlikte büyür. 1 veya daha büyük bir değer
kullanın: Graphviz daha küçük bir sayıyı 1 sayar, dot-engine ise henüz saymaz.

```dot sample
digraph {
  a [fontsize=10]
  b
  c [fontsize=28]
}
```

## fontcolor {#fontcolor}

<KeywordFacts ids="attribute:fontcolor" />

Yalnızca metnin rengidir. `blue` gibi bir ad veya `#3366cc` gibi bir kod kullanın.

```dot sample
digraph {
  a [fontcolor=blue]
  b [fontcolor="#cc3300"]
}
```

İki değer burada farklı çalışır. `none` siyah metin verir; Graphviz ise hiç metin çizmez.
Renk listesi de bir uyarıyla birlikte siyah metin verir.

## fontnames {#fontnames}

<KeywordFacts ids="attribute:fontnames" />

Üç eski yazı tipinin adlarının SVG'ye nasıl yazılacağını belirler: Times, Helvetica ve
Courier. `svg` ile Helvetica `sans-Serif`, Courier ise `monospace` olur. Onsuz ya da `ps`
veya `gd` ile ad korunur ve genel bir ad eklenir: `Helvetica,sans-Serif`. Diğer yazı
tipleri değişmez.

```dot sample
digraph {
  fontnames=svg
  a [fontname="Helvetica"]
  b [fontname="Courier"]
}
```

Buna nadiren ihtiyaç duyarsınız.

*Bu sayfanın bazı bölümleri, [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/) lisansıyla
sunulan [Graphviz belgelerinden](https://graphviz.org/docs/attrs/fontname/)
uyarlanmıştır.*
