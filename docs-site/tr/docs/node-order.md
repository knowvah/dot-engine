---
description: Düğümleri yazdığınız sırada tutun
sourceHash: 09a237ab5892f741fdc2bc4d071f74000d974fe67552e7018b3805cd557fd47c
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Bir sıra içindeki düzen

dot, en az kenarın kesiştiği sıralamayı arar. Böyle birden fazla sıralama varsa düğümleri
hangi sırayla yazdığınız önem kazanır. Bu yüzden önce onları istediğiniz sırayla adlandırın:

```dot sample
digraph {
  breakfast; lunch; dinner
  day -> { lunch; dinner; breakfast }
}
```

Aynı sıradaki düğümler arasına konan görünmez kenarların onları sıraya dizdiğini okumuş
olabilirsiniz. Bunlar dot'un önceden bulduğu bir sıralamayı tersine çevirmez. 16.1.1
sürümünden beri Graphviz'de de böyledir; önceden işe yarıyordu.

## ordering {#ordering}

<KeywordFacts ids="attribute:ordering" />

`out` ile, bir düğümden çıkan kenarlar soldan sağa, onları yazdığınız sırayla gitmelidir.
`in` ile bu, gelen kenarlar için geçerlidir.

Çoğu kez işe yaramaz: dot'un önceden bulduğu bir sıralamayı tersine çeviremez; 16.1.1
sürümünden beri Graphviz'de de böyledir. Bunun yerine düğümleri yukarıdaki gibi istediğiniz
sırayla adlandırın.

```dot sample
digraph {
  ordering=out
  a -> x
  a -> z
  a -> y
  b -> x
  b -> z
}
```

Grafta verilirse bütün düğümler için geçerlidir. Bir düğümde verilirse o düğüm için
geçerlidir. Daha fazla kenarın kesişmesine yol açabilir.

## group {#group}

<KeywordFacts ids="attribute:group" />

Aynı gruptaki düğümler arasındaki kenarlar düz tutulur, öteki şeyler de onların yolundan
uzak tutulur. Değer, istediğiniz herhangi bir sözcüktür.

```dot sample
digraph {
  a [group=main]; c [group=main]
  a -> b
  a -> c
}
```

Grup olmadan bir kenarı daha düz yapmak için [`weight`](./edge-length#weight) kullanın.

*Bu sayfanın bazı bölümleri, [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/) lisansıyla
sunulan [Graphviz belgelerinden](https://graphviz.org/docs/attrs/ordering/)
uyarlanmıştır.*
