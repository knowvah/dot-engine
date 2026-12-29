---
description: Boşluklu adlar, uzun dizeler ve yorumlar yazın
sourceHash: 6057e019a44ef6a10e3db005e2ad79bdd904e910e1f9103a5b7d278950da4594
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Adlar, dizeler ve yorumlar

Düğüm adları ve öznitelik değerleri aynı kurallara uyar. Düz bir sözcük olduğu gibi
yazılabilir. Bunun dışındaki her şey tırnak içine alınır.

```dot sample
digraph {
  start -> "make tea"
  "make tea" -> 2 -> "3 pm"
}
```

Tırnak hiçbir zaman yanlış olmaz. Emin değilseniz veya adları bir program yazıyorsa,
hepsini tırnak içine alın.

## Düz sözcükler {#syntax-unquoted-name}

<KeywordFacts ids="syntax:unquoted-name" />

Harfler, rakamlar ve `_`; ancak başta rakam olmaz. Diğer dillerin harfleri de harf sayılır.

```dot sample
digraph {
  first_step -> café
}
```

Kısa çizgi bunlardan biri değildir: `a-b` bir hatadır, `"a-b"` ise bir addır.

## Sayılar {#syntax-number}

<KeywordFacts ids="syntax:number" />

Bir sayı için tırnak gerekmez. Eksi işareti ve ondalık noktası içerebilir.

```dot sample
graph {
  1 -- -2.5
  1 -- .5
}
```

Adlar metin olarak karşılaştırılır, bu yüzden `1` ve `1.0` iki ayrı düğümdür. Bir sayının
hemen ardından gelen harf onu böler: `1a`, bir uyarı ve iki düğüm verir: `1` ve `a`.

## Tırnak içinde {#syntax-quoted-string}

<KeywordFacts ids="syntax:quoted-string" />

Çift tırnaklar arasında her şeye izin verilir. İçlerindeki bir tırnağı `\"` biçiminde yazın.

```dot sample
digraph {
  "node" -> "say \"hi\""
}
```

`a` ve `"a"` aynı düğümdür: tırnaklar adın parçası değildir. Bir
[etikette](./labels#type-escstring), `\` ile yapılan başka birleşimlerin de anlamı vardır.

## HTML benzeri {#syntax-html-string}

<KeywordFacts ids="syntax:html-string" />

`<` ile `>` arasındaki bir değer, HTML benzeri metin olarak okunur. Etiketler için
düşünülmüştür. Bkz. [metin](./html-text) ve [tablolar](./html-tables).

```dot sample
digraph {
  a [label=<<B>bold</B> or not>]
}
```

Açılı ayraçlar onun bir parçasıdır: `<a>` ve `"a"` iki ayrı düğümdür.

## Uzun dizeler {#syntax-string-concatenation}

<KeywordFacts ids="syntax:string-concatenation syntax:line-continuation" />

Bir dizeyi birkaç satıra yaymanın iki yolu vardır. Tırnaklı dizeleri `+` ile birleştirin
veya tırnakların içinde bir satırı `\` ile bitirin. İkisi de metne satır sonu eklemez.

```dot sample
digraph {
  a [label="one long " + "label"]
  b [label="another \
long label"]
}
```

Sonraki satırın başındaki boşluklar dizenin parçası olur; bu yüzden `+` ile düzeni korumak
daha kolaydır.

## Okuyan için yorumlar {#syntax-line-comment}

<KeywordFacts ids="syntax:line-comment syntax:block-comment syntax:hash-comment" />

C'deki ve kabuk betiklerindeki ile aynıdır. `//` ve `#` satırın sonuna kadar sürer,
`/* … */` ise herhangi bir uzunlukta olabilir.

```dot sample
digraph {
  # the whole line
  a -> b  // the rest of the line
  /* b -> c
     c -> d */
}
```

Tırnak içinde bunlar düz metindir; dolayısıyla dize içindeki bir web adresi güvendedir.

## Çıktıdaki yorumlar {#comment}

<KeywordFacts ids="attribute:comment" />

Metin, SVG'ye düğümün veya kenarın yanında bir XML yorumu olarak yazılır. Onu çizimde
görmezsiniz. Dosyada bir yeri bulmanıza yardımcı olur.

```dot sample
digraph {
  comment="made by hand"
  a -> b [comment="the only edge"]
}
```

*Bu sayfanın bazı bölümleri, [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/) lisansıyla
sunulan [Graphviz belgelerinden](https://graphviz.org/doc/info/lang.html) uyarlanmıştır.*
