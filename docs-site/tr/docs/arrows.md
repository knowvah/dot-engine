---
description: Bir kenarın uçlarını seçin
sourceHash: 866723882e2b73d3a6669f518079e17adb4f86be423d11f13ea888c296eff2a0
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Ok uçları

Bir `digraph` içinde her kenar bir okla biter. Okun şeklini ve boyutunu seçebilir, öteki uca
da bir tane koyabilirsiniz.

```dot sample
digraph {
  rankdir=LR
  client -> server [dir=both,
    arrowtail=odot, arrowhead=vee]
}
```

## dir {#dir}

<KeywordFacts ids="attribute:dir type:dirType" />

Hangi uçlarda ok olduğu. Yalnızca çizimi değiştirir: `a -> b` içinde `a` yine `b`'nin
üstündedir.

```dot sample
digraph {
  rankdir=LR
  a -> forward
  b -> back [dir=back]
  c -> both [dir=both]
  d -> none [dir=none]
}
```

Yönsüz bir `graph`, siz `dir` ayarlayana kadar ok taşımaz.

## arrowhead ve arrowtail {#arrowhead}

<KeywordFacts ids="attribute:arrowhead attribute:arrowtail type:arrowType" />

Kenarın sonundaki ve başlangıcındaki şekil. `arrowtail` yalnızca `dir=both` ya da `dir=back`
ile görünür: hiçbir şey yapmıyormuş gibi görünmesinin olağan nedeni budur.

```dot sample
digraph {
  rankdir=LR
  order -> item [dir=both,
    arrowtail=diamond, arrowhead=none]
}
```

Adlar küçük harflerledir. Bilmediği bir ad için dot-engine olağan oku çizer. Graphviz hiç ok
çizmez ve bir uyarı yazar.

## arrowsize {#arrowsize}

<KeywordFacts ids="attribute:arrowsize" />

Okları büyütür ya da küçültür: `2` iki kat büyüktür. Kalın bir çizgiyle de büyürler.

```dot sample
digraph {
  rankdir=LR
  a -> small [arrowsize=0.5]
  b -> large [arrowsize=2]
}
```

## Üçgenler {#normal}

<KeywordFacts ids="arrow:normal arrow:inv arrow:empty arrow:invempty" />

Olağan ok ve aynısının ters yönlüsü. `empty` ve `invempty`, `onormal` ve `oinv` için daha
eski adlardır.

```dot sample
digraph {
  rankdir=LR
  edge [arrowsize=2, arrowhead=none]
  a -> normal [arrowhead=normal]
  b -> inv [arrowhead=inv]
  c -> empty [arrowhead=empty]
  d -> invempty [arrowhead=invempty]
}
```

## Dikdörtgenler, noktalar ve çizgiler {#box}

<KeywordFacts ids="arrow:box arrow:diamond arrow:dot arrow:tee" />

```dot sample
digraph {
  rankdir=LR; edge [arrowsize=2]
  a -> box [arrowhead=box]
  b -> diamond [arrowhead=diamond]
  c -> dot [arrowhead=dot]
  d -> tee [arrowhead=tee]
}
```

## Sivri uçlar ve eğriler {#vee}

<KeywordFacts ids="arrow:vee arrow:open arrow:crow arrow:curve arrow:icurve" />

`open`, `vee` için daha eski bir addır. `crow`, bir veritabanı diyagramındaki “çok”
işaretidir.

```dot sample
digraph {
  rankdir=LR; edge [arrowsize=2]
  a -> vee [arrowhead=vee]
  b -> open [arrowhead=open]
  c -> crow [arrowhead=crow]
  d -> curve [arrowhead=curve]
  e -> icurve [arrowhead=icurve]
}
```

## Ok olmaması {#none}

<KeywordFacts ids="arrow:none" />

Çizgi düğüme kadar gider. Bir [dizi](#multiple) içinde `none`, kısa bir düz çizgi parçasıdır.

```dot sample
digraph {
  rankdir=LR; edge [arrowsize=2]
  a -> none [arrowhead=none]
  b -> gap [arrowhead=dotnonedot]
}
```

## İçi boş ve yarım şekiller {#o}

<KeywordFacts ids="arrow:o arrow:l arrow:r" />

Bir adın önündeki harfler:

- `o` şeklin içini boş bırakır. `normal`, `inv`, `box`, `diamond` ve `dot` için.
- `l` kenar boyunca bakıldığında yalnızca sol yarısını, `r` yalnızca sağ yarısını çizer.
  `dot` dışındaki her şekil için.

İkisini birlikte kullanabilirsiniz: `olbox`.

```dot sample
digraph {
  rankdir=LR; edge [arrowsize=2]
  a -> odiamond [arrowhead=odiamond]
  b -> lnormal [arrowhead=lnormal]
  c -> rnormal [arrowhead=rnormal]
  d -> olbox [arrowhead=olbox]
}
```

Bunlardan sonra her zaman bir şekil yazın. Tek başına bir harf Graphviz'de olağan ok demektir,
ama dot-engine onu yok sayar.

## Daha eski harfler {#e}

<KeywordFacts ids="arrow:e arrow:half" />

`e`, `o` ile aynıdır, `half` da `l` ile. Onları eski dosyalarda `ediamond` ve `halfopen`
olarak görebilirsiniz.

```dot sample
digraph {
  rankdir=LR; edge [arrowsize=2]
  a -> ediamond [arrowhead=ediamond]
  b -> halfopen [arrowhead=halfopen]
}
```

## Birkaç şekil {#multiple}

<KeywordFacts ids="arrow:multiple" />

En fazla dört adı art arda yazın. İlki düğümün yanındakidir.

```dot sample
digraph {
  rankdir=LR; edge [arrowsize=1.5]
  one -> many [arrowhead=crowtee]
  a -> b [arrowhead=invdot]
  c -> d [arrowhead=normalnormal]
}
```

*Bu sayfanın bazı bölümleri, [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/) lisansıyla
sunulan [Graphviz belgelerinden](https://graphviz.org/doc/info/arrows.html)
uyarlanmıştır.*
