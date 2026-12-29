---
description: Bir kenarı daha uzun, daha kısa ya da daha düz yapın
sourceHash: 6c9a090e88fee634b5db5ec1dd6b3106a8395e88373dce508a8abc9d1d4889de
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Kenar uzunluğu ve ağırlığı

dot ve yaylı motorlar bir kenarı farklı biçimlerde ölçer, bu yüzden her birinin kendi
özniteliği vardır.

```dot sample
digraph {
  a -> b [minlen=2]
  a -> c
}
```

| Kullandığınız | Uzunluk için | Çekim için |
|---|---|---|
| dot | [`minlen`](#minlen), sıra cinsinden | [`weight`](#weight) |
| neato, fdp | [`len`](#len), inç cinsinden | [`weight`](#weight) |

Öteki motorlarda bir kenarın uzunluğunu ayarlayamazsınız.

## minlen {#minlen}

<KeywordFacts ids="attribute:minlen" />

İki düğüm arasındaki en az sıra sayısı. `0` ile aynı sırada olabilirler. Kesirli kısım
atılır: `1.7`, `1`'dir.

```dot sample
digraph {
  a -> b [minlen=3]
  a -> c [minlen=0]
}
```

Bu bir en küçük değerdir: başka kenarlar düğümleri birbirinden iterse kenar uzar.

## len {#len}

<KeywordFacts ids="attribute:len" />

Motorun kenara vermeye çalıştığı uzunluk, bir düğümün merkezinden ötekinin merkezine.
Kenarlar birbirini çektiği için tam olarak tutması seyrektir.

```dot sample engine=neato
graph {
  a -- b [len=2.5]
  a -- c
  a -- d
}
```

## weight {#weight}

<KeywordFacts ids="attribute:weight" />

Kenarın ne kadar önemli olduğu. **dot**'ta ağırlığı yüksek bir kenar daha kısa ve daha düz
olur. Burada `c`'yi `a`'nın tam altına koyar:

```dot sample
digraph {
  a -> b
  a -> c [weight=9]
}
```

dot'ta bir tam sayı olmalıdır; `0` da olur ve kenarın yerleşim için önem taşımadığı
anlamına gelir.

**fdp**'de daha yüksek bir ağırlık, düğümleri `len`'in istediği uzaklığa çeker. **neato**'da
bu yalnızca [`mode=KK`](./neato#mode) ile böyledir. Onun öteki kiplerinde ve circo, osage ve
sfdp'de `weight` bir şey yapmaz.

```dot sample engine=neato
graph {
  mode=KK
  a -- b -- c -- d -- a
  a -- c [len=2, weight=9]
}
```

**twopi**'de `weight=0` olan bir kenar, motor merkeze giden yolu ararken sayılmaz.

*Bu sayfanın bazı bölümleri, [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/) lisansıyla
sunulan [Graphviz belgelerinden](https://graphviz.org/docs/attrs/weight/) uyarlanmıştır.*
