---
description: Bir dosya, veritabanı veya bileşen çizin
sourceHash: 63ef0f87d590942b2d65502f0e6473808888bdba0ec2484b6a4b063b2ad4a198
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Simgeler: dosyalar, veritabanları, bileşenler

Bazı şekiller bir nesnenin yerini tutar; bu, yazılım çizimlerinde yardımcı olur.

```dot sample
digraph {
  notes [shape=note]
  app [shape=component]
  users [shape=cylinder]
  notes -> app -> users
}
```

Bunlar da diğerleri gibi düğümdür: renk alırlar ve onlara bir [boyut](./node-size)
verebilirsiniz.

## Kâğıtlar ve klasörler {#note}

<KeywordFacts ids="shape:note shape:tab shape:folder" />

Köşesi kıvrık bir kâğıt, solda sekmesi olan bir sayfa ve sekmesi sağda olan bir klasör.

```dot sample
graph {
  a [shape=note, label="a file"]
  b [shape=tab, label="a package"]
  c [shape=folder, label="a folder"]
}
```

## Veriler ve programlar {#cylinder}

<KeywordFacts ids="shape:cylinder shape:component shape:box3d" />

Silindir, veritabanı için alışılmış işarettir. Bileşen, UML'deki bileşendir. `box3d` ise
derinliği olan bir dikdörtgendir.

```dot sample
graph {
  a [shape=cylinder, label="a database"]
  b [shape=component, label="a program"]
  c [shape=box3d, label="a server"]
}
```

Burada bir silindirin her zaman tek bir dış çizgisi vardır. Graphviz'de `peripheries=2` ona
ikinci bir dış çizgi verir.
