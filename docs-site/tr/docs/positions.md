---
description: Düğümlerin nereye gideceğini söyleyin ve yalnızca çizin
sourceHash: 281c79e482838bdf0320bf6727c6d70e243ddc9df35ec3d2412596a563dc2d07
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Kendi konumlarınız

Bazı düğümleri sabitleyip ötekileri motora yerleştirtebilirsiniz. Ya da bütün konumları
verirsiniz ve dot-engine yalnızca çizer.

```dot sample engine=neato
graph {
  a [pos="0,0!"]
  b [pos="2,0!"]
  c [pos="1,1!"]
  a -- b -- c -- a
}
```

## pos {#pos}

<KeywordFacts ids="attribute:pos type:point" />

Bir düğümün merkezinin nerede olduğu: `x,y`; `y` yukarı doğrudur. Birim motora bağlıdır.

- **neato** ve **fdp**'de inçtir. Düğüm orada başlar, ama hareket eder. Sonunda `!` varsa
  orada kalır.
- **nop**'ta puntodur ve düğüm hiç hareket etmez.

Öteki motorlar onu yok sayar. Çizim sol alttan başlayacak biçimde taşınır, bu yüzden
yalnızca uzaklıklar önemlidir.

```dot sample engine=neato
graph {
  left [pos="0,0!"]
  right [pos="3,0!"]
  left -- x -- right
  x -- y
}
```

Bir kenarda `pos`, çizgisinin noktalarını tutar. Bunu yalnızca `nop2` okur.

## pin {#pin}

<KeywordFacts ids="attribute:pin" />

`!` ile aynıdır, ama bir kerede birçok düğüm için.

```dot sample engine=neato
graph {
  node [pin=true]
  a [pos="0,0"]; b [pos="1.5,0"]
  c [pos="1.5,1"]; d [pos="0,1"]
  a -- b -- c -- d -- a
}
```

## inputscale {#inputscale}

<KeywordFacts ids="attribute:inputscale" />

Biriminizden kaç tanesinin bir inç ettiği. `72` ile punto yazabilirsiniz.

```dot sample engine=neato
graph {
  inputscale=72
  a [pos="0,0!"]
  b [pos="100,50!"]
  a -- b
}
```

## nop ve nop1 {#nop}

<KeywordFacts ids="engine:nop engine:nop1" />

Tek bir motorun iki adı. Bütün düğümleri oldukları yerde tutar ve yalnızca kenarların
çizgilerini bulur. Onu, [`dot`](./formats#dot) çıktısında olduğu gibi, zaten bir yerleşimi
olan bir graf için kullanın. Bir düğümün `pos` değeri yoksa bu bir hatadır.

```dot sample engine=nop
graph {
  a [pos="0,0"]
  b [pos="100,0"]
  c [pos="50,60"]
  a -- b -- c
}
```

```dot sample engine=nop1
digraph {
  a [pos="0,60"]
  b [pos="90,0"]
  a -> b
}
```

Graphviz'de aynısı `neato -n`'dir.

## nop2 {#nop2}

<KeywordFacts ids="engine:nop2" />

Graf bunlara sahipse kenarların çizgilerini ve etiketlerin yerlerini de korur. `neato -n2`
ile aynıdır.

```dot sample engine=nop2
graph {
  a [pos="0,0"]; b [pos="120,0"]
  a -- b [pos="27,0 45,50 75,50 93,0"]
}
```

## notranslate {#notranslate}

<KeywordFacts ids="attribute:notranslate" />

Çizimi sol alta taşımak yerine sayıları oldukları gibi bırakır. dot-engine'de bunu yalnızca
`nop` yapar; Graphviz'de böyle olmasa da neato onu yok sayar. Bunu konumların bulunduğu metin
biçimlerinde görürsünüz.

```dot sample engine=nop
graph {
  notranslate=true
  a [pos="100,100"]
  b [pos="200,100"]
  a -- b
}
```

## start {#start}

<KeywordFacts ids="attribute:start type:startType" />

Motor başlamadan önce düğümlerin nerede olduğu. Başka bir başlangıç başka bir çizim
verebilir. Sizinki karışık görünüyorsa birkaç sayı deneyin.

- **Bir sayı** düğümleri dağıtır. Aynı sayı aynı çizimi verir.
- **`regular`** onları bir çembere koyar.
- **`self`** neato'nun başlangıcı kendisinin bulmasını sağlar.
- **`random`**: Graphviz'de her seferinde başka bir çizim. dot-engine'de her zaman aynısıdır.

```dot sample engine=neato
graph {
  start=7
  a -- b -- c -- d -- a
  a -- c
}
```

## normalize {#normalize}

<KeywordFacts ids="attribute:normalize" />

Çizimi, ilk kenar yatay duracak ve ilk düğüm solda olacak biçimde döndürür. Bir sayı ise
bunun yerine kenarın alacağı açıdır.

```dot sample engine=neato
graph {
  normalize=true
  a -- b -- c -- d
}
```

## dim ve dimen {#dim}

<KeywordFacts ids="attribute:dim attribute:dimen" />

Yerleşimin kaç boyutu olduğu. `3` ile motorun grafı çözmek için daha çok yeri olur ve sonucu
yukarıdan görürsünüz. `dimen`, bunlardan kaçının çıktı için tutulacağıdır. Yalnızca `dimen`
ayarlarsanız ikisi için de geçerlidir.

```dot sample engine=neato
graph {
  dim=3
  node [shape=circle, width=0.3]
  a -- b -- c -- d -- a
  a -- c; b -- d
  e -- { a; b; c; d }
}
```

```dot sample engine=neato
graph {
  dimen=3
  a -- b -- c -- a
  c -- d -- e -- b
}
```

## z {#z}

<KeywordFacts ids="attribute:z" />

`dim=3` için üçüncü koordinat. Çıktıya yazılır, ama bir çizim onu göstermez.

```dot sample engine=neato
graph {
  dim=3
  a [pos="0,0!", z=36]
  b [pos="1,1!"]
  a -- b
}
```

*Bu sayfanın bazı bölümleri, [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/) lisansıyla
sunulan [Graphviz belgelerinden](https://graphviz.org/docs/attrs/pos/) uyarlanmıştır.*
