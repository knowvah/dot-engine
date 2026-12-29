---
description: Grafın arkasına kendi şekillerinizi çizin
sourceHash: 2fd562211e91abdf700367ab73ab641d95f0d6116a5f71ebf9844cd6c767c6b9
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Arka plana çizme

Grafın arkasına, `xdot` çıktı biçiminin kullandığı dildeki komutlarla çizgiler ve şekiller
çizebilirsiniz.

```dot sample
digraph {
  _background="C 9 -lightblue
    P 4 0 0 62 0 62 54 0 54"
  a -> b
}
```

## _background {#_background}

<KeywordFacts ids="attribute:_background" />

Yalnızca grafta verilir. Konumlar bitmiş yerleşimin konumlarıdır, punto cinsinden; `0 0` sol
alttadır. Bu yüzden düğümlerin nerede olduğunu bilmeniz gerekir: önce yerleşimi çalıştırın ve
[konumları çıktıdan okuyun](./results).

Çizim, şekiller için büyümez. Dışarı taşan kısım kesilir.

```dot sample
digraph {
  _background="c 3 -red
    L 2 0 54 62 54"
  a -> b
}
```

Komutlarda bir yanlış varsa hiçbir şey çizilmez ve bir uyarı verilir.

## Komutlar {#type-xdot}

<KeywordFacts ids="type:xdot" />

| Komut | Çizdiği |
|---|---|
| `E x y w h`, `e x y w h` | `x y` çevresinde, `w` ve `h`'nin söylediği kadar yarı genişlikte ve yarı yükseklikte bir elips; `E` doludur |
| `P n …`, `p n …` | Her biri bir `x` ve bir `y` olan `n` köşeli bir çokgen; `P` doludur |
| `L n …` | `n` noktadan geçen bir çizgi |
| `b n …`, `B n …` | `n` denetim noktalı bir eğri; `b` doludur |
| `C n -…` | Dolgu rengini ayarlar |
| `c n -…` | Çizgi rengini ayarlar |
| `S n -…` | Çizgilerin [stilini](./line-styles#style) ayarlar |

Son üçünde `n`, `-` işaretinden sonraki harflerin sayısıdır.

```dot sample
digraph {
  _background="C 4 -gold
    E 27 18 34 22
    S 6 -dashed c 4 -blue
    e 27 90 34 22"
  a -> b
}
```

Metin, yani `T` komutu, çizilmez. Graphviz'de de böyledir.

*Bu sayfanın bazı bölümleri, [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/) lisansıyla
sunulan [Graphviz belgelerinden](https://graphviz.org/docs/outputs/canon/#xdot)
uyarlanmıştır.*
