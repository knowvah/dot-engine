---
description: Bağlı olmayan bir grafın parçalarını düzenleyin
sourceHash: 8fd3ac94612c2fc07f25a477545cf9e6312c5e393951a819ae902b70b152a739
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Ayrı parçaları yerleştirme

Bir grafın hiçbir kenarın bağlamadığı parçaları olabilir. dot onları yan yana koyar. Öteki
motorlar her parçayı kendi başına yerleştirir, sonra bunları birbirine doğru iter.

## pack {#pack}

<KeywordFacts ids="attribute:pack" />

`true` ile dot da parçaları sıkıca yerleştirir. Bir sayı, her parçanın çevresindeki yerdir,
punto cinsinden, ve sıkıca yerleştirmeyi de açar.

```dot sample
digraph {
  pack=true
  a -> b -> c
  d -> e; f -> g; h; i
}
```

## packmode {#packmode}

<KeywordFacts ids="attribute:packmode type:packMode" />

Parçaların nasıl bir araya getirileceği. dot'ta sıkıca yerleştirmeyi de açar.

- **`node`** parçaların şekillerini birbirinin içine oturtur.
- **`clust`** ayrıca kümeleri bütün tutar.
- **`graph`** her parçayı bir dikdörtgen olarak ele alır.
- **`array`** parçaları bir tabloya koyar.

`"node"` ve `"graph"` sözcüklerini tırnak içinde yazın, çünkü bu ikisi anahtar sözcüktür.

```dot sample
digraph {
  packmode=array_3
  a -> b
  c; d -> e; f; g
}
```

`array_` sonrasında harfler ve ardından bir sayı yazabilirsiniz:

| İşaret | Anlamı |
|---|---|
| bir sayı | O kadar sütun, `c` ile ise satır |
| `c` | Tabloyu sütun sütun doldur |
| `t`, `b` | Bir satırın üstüne ya da altına hizala |
| `l`, `r` | Bir sütunun soluna ya da sağına hizala |
| `u` | `sortv` sırasını kullan |
| `i` | Girdinin sırasını koru |

## sortv {#sortv}

<KeywordFacts ids="attribute:sortv" />

`packmode=array_u` için tablodaki yer. Küçük sayılar önce gelir. osage'de onu düğümlere ve
kümelere yazın.

```dot sample engine=osage
graph {
  packmode=array_u3
  gold [sortv=1]
  bronze [sortv=3]
  silver [sortv=2]
}
```

*Bu sayfanın bazı bölümleri, [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/) lisansıyla
sunulan [Graphviz belgelerinden](https://graphviz.org/docs/attr-types/packMode/)
uyarlanmıştır.*
