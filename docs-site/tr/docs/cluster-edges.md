---
description: Bir kenarı bir kümenin kenarlığında bitirin
sourceHash: 7871ae136cbf933b339c33492bd1fb8283efef4d4b14dffc35f107d041308b3d
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Kümelere giden kenarlar

Bir kenar her zaman iki düğümü birleştirir. İki kümeyi birleştiriyormuş gibi görünmesi için
onu her birindeki birer düğüm arasında çizin ve dot'un onu kenarlıklarda kesmesini sağlayın.

```dot sample
digraph {
  compound=true; ranksep=0.9
  subgraph cluster_shop {
    label="Shop"; cart -> order
  }
  subgraph cluster_bank {
    label="Bank"; check -> pay
  }
  order -> check [ltail=cluster_shop,
                  lhead=cluster_bank]
}
```

Bunun için üç şey gerekir:

1. Grafta `compound=true`.
2. Her kümede birer tane olmak üzere iki gerçek düğüm arasında bir kenar.
3. O kenarda, kümenin **adıyla** `lhead`, `ltail` ya da ikisi birden. Buradaki ad
   `cluster_bank`'tır; `Banka` yalnızca etiketidir.

Bunu yalnızca dot motoru yapar. Ötekiler kenarı düğüme kadar çizer.

## compound {#compound}

<KeywordFacts ids="attribute:compound" />

Kesmeyi bütün graf için açar. Bu olmadan `lhead` ve `ltail` bir şey yapmaz ve uyarı da
verilmez. Kenarın `b`'ye kadar devam ettiğini görmek için bu örnekten ilk satırı çıkarın.

```dot sample
digraph {
  compound=true
  subgraph cluster_one { b; c }
  a -> b [lhead=cluster_one]
}
```

## lhead {#lhead}

<KeywordFacts ids="attribute:lhead" />

Kenarın bittiği küme. Ok ucu onun kenarlığına taşınır. Kenarın başındaki düğüm o kümede
olmalı, kuyruğundaki düğüm ise olmamalıdır.

```dot sample
digraph {
  compound=true
  subgraph cluster_team { ann; bob; cho }
  boss -> bob [lhead=cluster_team]
}
```

Ad yanlışsa ya da düğüm kümede değilse dot kenarı düğüme kadar çizer ve bir uyarı yazar.

## ltail {#ltail}

<KeywordFacts ids="attribute:ltail" />

Kenarın başladığı küme. Kenarın kuyruğundaki düğüm o kümede olmalı, başındaki düğüm ise
olmamalıdır.

```dot sample
digraph {
  compound=true
  subgraph cluster_team { ann; bob; cho }
  bob -> report [ltail=cluster_team]
}
```

Yönsüz bir grafta kuyruk, önce yazdığınız düğümdür: `a -- b` içinde bu `a`'dır.

## Düğümü özenle seçin

Kenar önce iki düğüm arasına yerleştirilir, sonra kesilir. Bu yüzden kenarın kenarlıkla
nerede buluşacağını seçtiğiniz düğüm belirler. Geniş bir kümede ortadaki bir düğümü alın.
Burada iki kenar aynı kümede, ama farklı yerlerde biter.

```dot sample
digraph {
  compound=true
  subgraph cluster_team { ann; bob; cho }
  x -> ann [lhead=cluster_team]
  y -> cho [lhead=cluster_team]
}
```

*Bu sayfanın bazı bölümleri, [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/) lisansıyla
sunulan [Graphviz belgelerinden](https://graphviz.org/docs/attrs/compound/)
uyarlanmıştır.*
