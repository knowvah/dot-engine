---
description: Tek bir etikette kalın yazıyı, renkleri ve boyutları karıştırın
sourceHash: c9d266c7c21df3d43ba274b5d64214f7c6d23d7c1768138a9632a71296418ffe
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# HTML benzeri etiketler: metin

Tırnak yerine `<` ile `>` arasında yazılan bir etiket, görünümünü sözcükten sözcüğe
değiştirebilir.

```dot sample
digraph {
  a [label=<<B>Water</B><BR/>
H<SUB>2</SUB>O at <FONT
COLOR="red">90°</FONT>>]
}
```

Dikkat etmeniz gerekenler:

- Yalnızca HTML'ye benzer. Var olan öğeler, bu sayfadakiler ile
  [tablolar](./html-tables) için olanlardan ibarettir.
- Her öğeyi kapatın: `<BR/>` yazın, `<BR>` değil.
- Metindeki `&`, `<` ve `>` karakterlerini `&amp;`, `&lt;` ve `&gt;` olarak yazın.
- `\n` ve ters eğik çizgili diğer kodlar çalışmaz. `<BR/>` kullanın.

Bir yanlıştan sonra düğüm etiketsiz çizilir ve bir hata oluşur. Graphviz'in `dot` komutu
ise hiçbir şey çizmez.

## Kalın, italik ve çizgiler {#b}

<KeywordFacts ids="html:B html:I html:U html:O html:S" />

Kalın, italik, metnin altında, üstünde veya ortasından geçen bir çizgi. Birini diğerinin
içine koyabilirsiniz.

```dot sample
digraph {
  a [label=<<B>bold</B> <I>italic</I>>]
  b [label=<<B><I>both</I></B>>]
  c [label=<<U>under</U> <O>over</O>>]
  d [label=<<S>through</S>>]
}
```

## Alçak ve yüksek metin {#sub}

<KeywordFacts ids="html:SUB html:SUP" />

Metni aşağı veya yukarı kaydırır. Metin küçülmez. Bunun için çevresine bir `FONT` koyun.

```dot sample
digraph {
  a [label=<H<SUB>2</SUB>O>]
  b [label=<x<SUP><FONT
    POINT-SIZE="9">2</FONT></SUP>>]
}
```

## Yeni satırlar {#br}

<KeywordFacts ids="html:BR html:BR.ALIGN" />

`ALIGN`, orada **biten** satırın nereye gideceğini söyler. Bu yüzden son satırın sonuna da
bir tane koyun.

```dot sample
digraph {
  a [label=<the longest line<BR/>
left<BR ALIGN="LEFT"/>
right<BR ALIGN="RIGHT"/>>]
}
```

DOT dosyasının kendisindeki bir satır sonu görünmez, ama sonraki satırın başındaki
boşluklar görünür. Bu yüzden metni girintilemeyin.

## FONT {#font}

<KeywordFacts ids="html:FONT html:FONT.COLOR html:FONT.FACE html:FONT.POINT-SIZE" />

İçindekinin rengini, yazı tipini veya boyutunu değiştirir. Belirtmedikleriniz çevresinde
olduğu gibi kalır.

```dot sample
digraph {
  a [label=<one <FONT
COLOR="red">two <FONT
POINT-SIZE="24">three</FONT></FONT>>]
  b [label=<some <FONT
FACE="Courier">code</FONT>>]
}
```

## Yorumlar {#comment}

<KeywordFacts ids="html:comment" />

`<!--` ile `-->` arasındaki metin atlanır.

```dot sample
digraph {
  a [label=<shown <!-- not shown -->>]
}
```

*Bu sayfanın bazı bölümleri, [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/) lisansıyla
sunulan [Graphviz belgelerinden](https://graphviz.org/doc/info/shapes.html#html)
uyarlanmıştır.*
