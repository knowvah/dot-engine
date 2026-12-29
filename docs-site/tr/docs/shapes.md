---
description: Bir düğüm için şekil seçin
sourceHash: df763ce46aab1cc77aa1a472fa03821356bf0ab78c387eebc7580a7f4a40a0a1
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Düğüm şekilleri

Siz aksini söyleyene kadar düğüm bir elipstir. `shape` özniteliğini tek bir düğümde veya
`node [shape=box]` ile tümünde ayarlayın.

```dot sample
digraph {
  node [shape=box]
  order -> "in stock?"
  "in stock?" [shape=diamond]
  "in stock?" -> ship -> done
  done [shape=doublecircle]
}
```

Başka şekiller kendi sayfalarındadır:
[dosyalar, veritabanları ve bileşenler](./symbol-shapes),
[sentetik biyoloji](./biology-shapes), [çokgenler](./polygons), [kayıtlar](./records) ve
[tablolar](./html-tables).

## shape {#shape}

<KeywordFacts ids="attribute:shape type:shape" />

Düğüm, metni dış çizginin içine sığana kadar büyür. Bu yüzden üçgen veya yıldız gibi eğik
kenarlı şekiller, aynı metni taşıyan bir dikdörtgenden çok daha büyük olur. Bunun nasıl
değiştirileceğini [Düğümlerin boyutu](./node-size) gösterir.

```dot sample
digraph {
  a [shape=box, label="same text"]
  b [shape=triangle, label="same text"]
}
```

Adları tam burada yazıldığı gibi yazın: `Box`, `box` değildir. Var olmayan bir ad için bir
dikdörtgen ve bir uyarı alırsınız.

## Dikdörtgenler {#box}

<KeywordFacts ids="shape:box shape:rect shape:rectangle shape:square" />

`box`, `rect` ve `rectangle` tek bir şeklin üç adıdır. `square` şeklinin kenarları eşit
uzunluktadır; bu yüzden metni ne kadar genişse o kadar yüksek olur.

```dot sample
graph {
  a [shape=box, label="box"]
  b [shape=rect, label="rect"]
  c [shape=rectangle, label="rectangle"]
  d [shape=square, label="square"]
}
```

## Yuvarlak şekiller {#ellipse}

<KeywordFacts ids="shape:ellipse shape:oval shape:circle shape:egg" />

`oval`, `ellipse` için başka bir addır. `egg` altta daha geniştir.

```dot sample
graph {
  node [shape=box]
  a [shape=ellipse]
  b [shape=oval]
  c [shape=circle]
  d [shape=egg]
}
```

## Üçgenler ve eşkenar dörtgenler {#diamond}

<KeywordFacts ids="shape:diamond shape:triangle shape:invtriangle" />

Bir addaki `inv`, baş aşağı demektir. Eşkenar dörtgen çoğu zaman bir karar için kullanılır.

```dot sample
graph {
  a [shape=diamond]
  b [shape=triangle]
  c [shape=invtriangle]
}
```

## Dört eğik kenar {#trapezium}

<KeywordFacts ids="shape:trapezium shape:invtrapezium shape:parallelogram" />

Akış şemalarında paralelkenar çoğu zaman girdi ve çıktı için kullanılır.

```dot sample
graph {
  a [shape=trapezium]
  b [shape=invtrapezium]
  c [shape=parallelogram]
}
```

## Beş ila sekiz kenar {#pentagon}

<KeywordFacts ids="shape:pentagon shape:hexagon shape:septagon shape:octagon" />

Daha fazla kenar veya yana yatan bir çokgen için bkz. [kendi çokgenleriniz](./polygons).

```dot sample
graph {
  a [shape=pentagon]
  b [shape=hexagon]
  c [shape=septagon]
  d [shape=octagon]
}
```

## Evler ve yıldızlar {#house}

<KeywordFacts ids="shape:house shape:invhouse shape:star" />

```dot sample
graph {
  a [shape=house]
  b [shape=invhouse]
  c [shape=star]
}
```

## Dış çizgisiz {#plaintext}

<KeywordFacts ids="shape:plaintext shape:none shape:plain shape:underline" />

`plaintext` ve `none` aynıdır: yalnızca metin ve çevresinde bir dikdörtgenin bırakacağı
kadar yer. `plain` ise çevresinde hiç yer bırakmaz; bu yüzden kenarlar metnin dibine kadar
gelir. Onu [tablolar](./html-tables) için kullanın. `underline` altına bir çizgi çizer.

```dot sample
digraph {
  start [shape=box]
  start -> plaintext -> plain
  start -> none -> underline
  plaintext [shape=plaintext]
  none [shape=none]
  plain [shape=plain]
  underline [shape=underline]
}
```

Dış çizgi tek bir durumda geri gelir: [`style=filled`](./fills#filled) ile arka plan dolu
bir dikdörtgendir.

## point {#point}

<KeywordFacts ids="shape:point" />

Kenarların buluştuğu veya bir grafın başladığı yer için küçük bir nokta. Etiketini
göstermez. Büyütmek için `width` ayarlayın. `height` de ayarlarsanız ikisinden küçük olanı
geçerli olur.

```dot sample
digraph {
  start [shape=point]
  start -> join -> end
  other -> join
  join [shape=point, width=0.15]
}
```

## Birkaç dış çizgi {#doublecircle}

<KeywordFacts ids="shape:doublecircle shape:doubleoctagon shape:tripleoctagon" />

Durum makinesi diyagramları bitiş için çift çember kullanır. Başka bir şekle ikinci bir dış
çizgi vermek için [`peripheries`](./polygons#peripheries) kullanın.

```dot sample
graph {
  a [shape=doublecircle]
  b [shape=doubleoctagon]
  c [shape=tripleoctagon]
}
```

## Ek çizgili dış çizgiler {#mcircle}

<KeywordFacts ids="shape:Mcircle shape:Mdiamond shape:Msquare" />

Bunlar büyük `M` harfiyle başlar.

```dot sample
graph {
  a [shape=Mcircle]
  b [shape=Mdiamond]
  c [shape=Msquare]
}
```

*Bu sayfanın bazı bölümleri, [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/) lisansıyla
sunulan [Graphviz belgelerinden](https://graphviz.org/doc/info/shapes.html) uyarlanmıştır.*
