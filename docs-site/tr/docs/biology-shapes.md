---
description: Bir genetik devre çizin
sourceHash: b704443f6223f74f56e8793df224a7b428567cfb8a82a9a7e36d787b260cf519
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Sentetik biyoloji şekilleri

Bu yirmi şekil, genetik tasarımları çizmek için bir standart olan SBOL Visual'ı izler.
Çoğu, DNA'nın yerini tutan bir çizginin üzerinde durur.

```dot sample
digraph {
  node [labelloc=b, height=0.9]
  p [shape=promoter, label="on"]
  r [shape=ribosite, label="cut"]
  c [shape=cds, label="gfp", labelloc=c]
  t [shape=terminator, label="stop"]
  { rank=same; p -> r -> c -> t }
}
```

Metin, düğümün ortasına, simgenin üstüne çizilir. İki ayar bunu önler: `labelloc=b` metni
alta koyar, `0.9` dolayında bir `height` de ona yer açar. Aşağıdaki örnekler bunları
kullanır. `cds` şeklinin bir çerçevesi vardır, bu yüzden metni ortada kalabilir.

## Genler {#promoter}

<KeywordFacts ids="shape:promoter shape:cds shape:terminator shape:utr" />

Okumanın başladığı yer, bir proteini kodlayan bölüm (`cds`), okumanın durduğu yer ve
okunan ama çevrilmeyen bir bölüm (`utr`).

```dot sample
graph {
  node [labelloc=b, height=0.9]
  promoter [shape=promoter]
  cds [shape=cds, labelloc=c]
  terminator [shape=terminator]
  utr [shape=utr]
}
```

## Kesme ve kararlılık {#ribosite}

<KeywordFacts ids="shape:ribosite shape:proteasesite shape:rnastab shape:proteinstab" />

Çarpı, RNA'nın veya proteinin kesildiği bir yeri belirtir. Çember, onu kararlı tutan bir
bölümü belirtir. İkisi sapından ayırt edilir: RNA için sap noktalıdır.

```dot sample
graph {
  node [labelloc=b, height=0.9]
  ribosite [shape=ribosite]
  proteasesite [shape=proteasesite]
  rnastab [shape=rnastab]
  proteinstab [shape=proteinstab]
}
```

## DNA oluşturma {#primersite}

<KeywordFacts ids="shape:primersite shape:restrictionsite shape:insulator" />

Bir primerin bağlandığı yer, bir enzimin kestiği yer ve komşularını birbirinden koruyan
bir bölüm.

```dot sample
graph {
  node [labelloc=b, height=0.9]
  primersite [shape=primersite]
  restrictionsite [shape=restrictionsite]
  insulator [shape=insulator]
}
```

## Bir parçanın uçları {#fivepoverhang}

<KeywordFacts ids="shape:fivepoverhang shape:threepoverhang shape:noverhang" />

Bir ipliğin diğerinden uzun olduğu yer, 5′ veya 3′ ucunda, ya da hiçbirinin uzun olmadığı
yer.

```dot sample
graph {
  node [labelloc=b, height=0.9]
  fivepoverhang [shape=fivepoverhang]
  threepoverhang [shape=threepoverhang]
  noverhang [shape=noverhang]
}
```

## Birleşim yerleri ve imzalar {#assembly}

<KeywordFacts ids="shape:assembly shape:signature" />

İki parçanın birleştirildiği yerdeki ek yeri ve yapımcısını adlandıran bir dizi.
`signature` şeklinin bir çerçevesi vardır, bu yüzden metni ortada kalabilir.

```dot sample
graph {
  a [shape=assembly, label="scar",
     labelloc=b, height=0.9]
  b [shape=signature, label="made by us"]
}
```

## Oklar {#rpromoter}

<KeywordFacts ids="shape:rpromoter shape:lpromoter shape:rarrow shape:larrow" />

Metin için yeri olan, sağa ve sola bakan geniş oklar. Biyoloji dışında da işe yararlar.

```dot sample
graph {
  a [shape=rpromoter, label="go right"]
  b [shape=lpromoter, label="go left"]
  c [shape=rarrow, label="next"]
  d [shape=larrow, label="back"]
}
```
