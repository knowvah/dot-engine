---
description: Tegyen egy élt hosszabbá, rövidebbé vagy egyenesebbé
sourceHash: 6c9a090e88fee634b5db5ec1dd6b3106a8395e88373dce508a8abc9d1d4889de
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Élek hossza és súlya

A dot és a rugós motorok különbözőképpen mérnek egy élt, ezért mindegyiknek saját attribútuma
van.

```dot sample
digraph {
  a -> b [minlen=2]
  a -> c
}
```

| Amit használ | A hosszhoz | A húzóerőhöz |
|---|---|---|
| dot | [`minlen`](#minlen), rangokban | [`weight`](#weight) |
| neato, fdp | [`len`](#len), hüvelykben | [`weight`](#weight) |

A többi motorban nem állíthatja be egy él hosszát.

## minlen {#minlen}

<KeywordFacts ids="attribute:minlen" />

A rangok legkisebb száma a két csúcs között. A `0` értékkel lehetnek ugyanazon a rangon. A
törtrész levágódik: az `1.7` értéke `1`.

```dot sample
digraph {
  a -> b [minlen=3]
  a -> c [minlen=0]
}
```

Ez alsó határ: az él hosszabb lesz, ha más élek széttolják a csúcsokat.

## len {#len}

<KeywordFacts ids="attribute:len" />

Az a hossz, amelyet a motor az élnek próbál adni, az egyik csúcs középpontjától a másikéig.
Ritkán jön ki pontosan, mert az élek húzzák egymást.

```dot sample engine=neato
graph {
  a -- b [len=2.5]
  a -- c
  a -- d
}
```

## weight {#weight}

<KeywordFacts ids="attribute:weight" />

Mennyire fontos az él. A **dot** motorban a nagy súlyú él rövidebb és egyenesebb lesz. Itt a
`c` csúcsot egyenesen az `a` alá teszi:

```dot sample
digraph {
  a -> b
  a -> c [weight=9]
}
```

A dot motorban egész számnak kell lennie; a `0` is működik, és azt jelenti, hogy az él nem
számít az elrendezésben.

Az **fdp** motorban a nagyobb súly a csúcsokat a `len` által kért távolság felé húzza. A
**neato** motorban ez csak [`mode=KK`](./neato#mode) esetén van így. A többi módjában,
valamint a circo, az osage és az sfdp motorban a `weight` nem csinál semmit.

```dot sample engine=neato
graph {
  mode=KK
  a -- b -- c -- d -- a
  a -- c [len=2, weight=9]
}
```

A **twopi** motorban a `weight=0` értékű él nem számít, amikor a motor a középpontba vezető
utat keresi.

*Az oldal egyes részei a
[Graphviz-dokumentáción](https://graphviz.org/docs/attrs/weight/) alapulnak,
amelynek licence [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
