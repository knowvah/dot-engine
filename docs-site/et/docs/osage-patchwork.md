---
description: Pakkige klastrid kokku või joonistage puukaart (treemap)
sourceHash: 00c5ba1a831c5479fa53a49a982ca8ff4d41e4e0ea632784d8f0e83857304e40
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# osage ja patchwork: ristkülikud

Mõlemad vaatavad klastreid, mitte servi. osage paneb sõlmed ja klastrid kõrvuti. patchwork
täidab ruudu ristkülikutega, mille pindalad teie valite.

## osage {#osage}

<KeywordFacts ids="engine:osage" />

```dot sample engine=osage
graph {
  subgraph cluster_x {
    label=fruit
    apple; pear; plum
  }
  subgraph cluster_y {
    label=nuts
    hazel; pecan
  }
}
```

Servad joonistatakse, kuid otse üle kõige. Kuidas ristkülikud on paigutatud, määratakse
atribuutidega [`pack`](./packing#pack), [`packmode`](./packing#packmode) ja
[`sortv`](./packing#sortv).

## patchwork {#patchwork}

<KeywordFacts ids="engine:patchwork" />

Puukaart (treemap). Iga sõlm on ristkülik, milline iganes selle `shape` ka on, ning `width`
ja `height` ei loe. Servad jäetakse ära.

```dot sample engine=patchwork
graph {
  node [style=filled]
  rent [area=9, fillcolor=gold]
  food [area=6, fillcolor=skyblue]
  bus [area=2, fillcolor=pink]
}
```

## area {#area}

<KeywordFacts ids="attribute:area" />

Kui suur sõlm on teistega võrreldes. Klastri puhul liidetakse selle sõlmede pindalad; tema
enda `area` loeb ainult siis, kui klaster on tühi. Väärtusega `0` või vähem saab sõlm `1`.

```dot sample engine=patchwork
graph {
  subgraph cluster_x {
    a [area=4]
    b [area=2]
  }
  c [area=3]
}
```

## inset {#inset}

<KeywordFacts ids="attribute:inset" />

Tühi ruum klastri äärise sees, et näeksite, kust see algab.

```dot sample engine=patchwork
graph {
  subgraph cluster_x {
    inset=8
    a [area=4]
    b [area=2]
  }
  c [area=3]
}
```
