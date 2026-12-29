---
description: Bir kenarı ya da yalnızca uçlarını etiketleyin
sourceHash: 1f5e0165b749223512870cad53e84b8196fe581a29806885ec18a375f00f9f93
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Kenar etiketleri

Bir kenarın [`label`](./labels#label) etiketi onun ortasının yanındadır. Her iki ucunda da
birer tane olabilir.

```dot sample
digraph {
  rankdir=LR
  order -> item [label="has", minlen=2,
    taillabel="1", headlabel="1..n"]
}
```

dot `label` için yer açar. Uçlardaki etiketler ya da bir
[`xlabel`](./label-position#xlabel) için yer açmaz, bu yüzden bunlar başka şeyleri örtebilir.

## headlabel ve taillabel {#headlabel}

<KeywordFacts ids="attribute:headlabel attribute:taillabel" />

Kenarın bittiği ve başladığı yerdeki metin. Kısa tutun.

```dot sample
digraph {
  node [shape=box]
  person -> car [headlabel="0..n  ",
    taillabel="  owner"]
}
```

## labeldistance ve labelangle {#labeldistance}

<KeywordFacts ids="attribute:labeldistance attribute:labelangle" />

Uçlardaki etiketleri taşır. `labeldistance` etiketlerin düğümden ne kadar uzakta olduğudur:
`2` olağanın iki katı uzaktır. `labelangle` onları kenarın ucu çevresinde derece cinsinden
saat yönünün tersine döndürür; `0` çizginin üzerindedir.

```dot sample
digraph {
  edge [minlen=2]
  a -> b [headlabel="far",
    labeldistance=5]
  c -> d [headlabel="left",
    labelangle=60, labeldistance=3]
}
```

Bir dot çiziminde yalnızca bazı kenarlar bunları ayarlarsa başka bir kenarın etiketi çizimin
kenarlığında kesilebilir. Bunu önlemek için bunları bütün kenarlar için ayarlayın. Graphviz'de
bu olmaz.

## labelfontname, labelfontsize, labelfontcolor {#labelfontname}

<KeywordFacts ids="attribute:labelfontname attribute:labelfontsize attribute:labelfontcolor" />

Uçlardaki etiketlerin yazı tipi. Ortadaki `label`,
[`fontname`](./fonts#fontname), `fontsize` ve `fontcolor` ile verileni korur.

```dot sample
digraph {
  rankdir=LR
  edge [labelfontname="Courier",
    labelfontsize=11, labelfontcolor=red]
  a -> b [label="middle", minlen=2,
    headlabel="end", taillabel="start"]
}
```

## labelfloat {#labelfloat}

<KeywordFacts ids="attribute:labelfloat" />

Etiketin başka kenarların ve düğümlerin üstünde durmasına izin verir. Çizim o zaman daha dar
olabilir.

```dot sample
digraph {
  a -> b [label="a long label",
    labelfloat=true]
  a -> c
}
```

## decorate {#decorate}

<KeywordFacts ids="attribute:decorate" />

Etiketin altını çizer ve onu bir çizgiyle kenarına bağlar, böylece hangi kenara ait olduğu
belli olur.

```dot sample
digraph {
  edge [decorate=true]
  a -> b [label="first"]
  a -> c [label="second"]
}
```

## labelaligned {#labelaligned}

<KeywordFacts ids="attribute:labelaligned" />

Etiketi kenar boyunca yazar. Yalnızca `label` için çalışır, HTML benzeri etiketler için
çalışmaz. Graphviz belgeleri ondan söz etmez.

```dot sample
digraph {
  rankdir=LR
  edge [labelaligned=true]
  a -> b [label="along"]
  a -> c [label="the edge"]
}
```
