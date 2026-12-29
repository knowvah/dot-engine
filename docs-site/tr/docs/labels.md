---
description: Bir düğümün, kenarın veya grafın metnini yazın
sourceHash: c97db99bfabf9609ad2635fca38cb065651a4686c1ffc85d85493dcabc2cf19c
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Etiketler

Etiket, gördüğünüz metindir. Bir düğüm, siz ona etiket verene kadar adını gösterir.
Kenarların, kümelerin ve grafın kendiliğinden bir etiketi yoktur.

```dot sample
digraph {
  label="Two steps"
  a [label="wash the cups"]
  b [label="dry the cups"]
  a -> b [label="then"]
}
```

Böylece düğümlerin, yazması kolay kısa adları ve uzun etiketleri olabilir.

## label {#label}

<KeywordFacts ids="attribute:label type:lblString" />

Metin iki biçimden birinde gelir. Tırnak içinde, aşağıda anlatılan kodları içeren düz
metindir. `<` ile `>` arasında ise [HTML benzeridir](./html-text) ve bölümleri kalın veya
başka renkte olabilir.

```dot sample
digraph {
  a [label="plain text"]
  b [label=<some <B>bold</B> text>]
  c [label=""]
}
```

`label=""` düğümü boş bırakır. Bir [kayıtta](./records) etiket, düğümü alanlara da böler.

## Yeni satırlar {#syntax-escape-newline}

<KeywordFacts ids="syntax:escape-newline syntax:escape-left syntax:escape-right" />

Yeni satır için üç kod vardır. Bunlar, orada **biten** satırın nereye gideceğini de
söyler: `\n` ortaya, `\l` sola, `\r` ise sağa.

```dot sample
digraph {
  a [shape=box, width=2,
     label="middle\nleft\lright\r"]
}
```

Tamamı solda duran bir metin için son satırı da `\l` ile bitirin. Onsuz, son satır ortada
kalır.

Metin sizin yerinize asla satırlara bölünmez. Uzun bir etiket geniş bir düğüm oluşturur.

## Metindeki adlar {#type-escstring}

<KeywordFacts ids="type:escString" />

Bazı kodlar bir adın yerini tutar. Böyle bir etiketi tüm düğümler veya kenarlar için bir
kez ayarlayın; her biri kendininkini gösterir. Etiketlerde ve bağlantılarda
oldukları gibi çalışırlar; ipucunda iki ters eğik çizgi yazın. İpucunu görmek için bir
düğümün üzerine gelin.

```dot sample
digraph {
  node [label="step \N",
        tooltip="This is \\N"]
  1 -> 2 -> 3
}
```

Bir ters eğik çizgi yazmak için iki tane kullanın: `"C:\\temp"`.

## \N, \G ve \L {#syntax-escape-n}

<KeywordFacts ids="syntax:escape-N syntax:escape-G syntax:escape-L" />

- `\N`, düğümün adıdır. Yalnızca düğümlerde çalışır.
- `\G`, etiketin ait olduğu grafın veya kümenin adıdır.
- `\L`, etiketin kendisidir. Etiketler için değil, bağlantılar ve ipuçları içindir.

Bir [ipucunda](./links#tooltip) bu kodlar ve `\E`, `\T` ve `\H` iki ters eğik çizgi
ister: `\\N`. Bir tanesiyle yalnızca harfi elde edersiniz. Graphviz'de de böyledir.

```dot sample
digraph shop {
  label="This is \G"
  a [label="node \N of \G"]
  b [label="link", URL="#\L"]
}
```

## \E, \T ve \H {#syntax-escape-e}

<KeywordFacts ids="syntax:escape-E syntax:escape-T syntax:escape-H" />

Kenarlar içindir: `\T` kuyruktaki düğümün, `\H` baştaki düğümün adıdır; `\E` ise ikisi ve
aralarındaki işleçtir.

```dot sample
digraph {
  edge [label="from \T\nto \H\n(\E)"]
  home -> work
}
```

## Özel karakterler {#syntax-entity}

<KeywordFacts ids="syntax:entity" />

Herhangi bir karakteri olduğu gibi yazabilirsiniz. Ya da HTML'deki gibi, adıyla veya
numarasıyla yazın: `&eacute;`, `&#945;`, `&#x3b1;`. Var olmayan bir ad, yazdığınız gibi
kalır.

```dot sample
digraph {
  a [label="&alpha; &rarr; &beta;"]
  b [label="&copy; caf&eacute;"]
}
```

## nojustify {#nojustify}

<KeywordFacts ids="attribute:nojustify" />

`\l` ve `\r` kodlarının neye göre ölçtüğünü söyler. Varsayılan olarak bu, düğümün
kenarlığıdır. `true` ile metnin en geniş satırıdır, böylece satırlar bir arada kalır.

```dot sample
digraph {
  node [shape=box, width=2.2,
        label="the widest line\nshort\l"]
  a
  b [nojustify=true]
}
```

Graphviz belgeleri bunu kenarlar, kümeler ve graf için de listeler. Orada hiçbir şey
yapmaz.

*Bu sayfanın bazı bölümleri, [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/) lisansıyla
sunulan [Graphviz belgelerinden](https://graphviz.org/docs/attr-types/escString/)
uyarlanmıştır.*
