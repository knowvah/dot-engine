---
description: Húzza szét a csúcsokat, vagy hagyjon margót a rajz körül
sourceHash: 73d9106631a7be7b948c05350856023a2fe7fe68f4550cb99d6e528d108bef38
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Távolságok

Mindegyik hüvelykben van megadva. Egy hüvelyk 72 pont, vagy böngészőben 96 képpont.

```dot sample
digraph {
  nodesep=1; ranksep=0.3
  a -> b
  a -> c
}
```

A neato, az fdp és az sfdp motorban nincs beállítható hely. Ott az élek hossza dönt: lásd
[Élek hossza és súlya](./edge-length) és [Átfedések megszüntetése](./overlap).

## nodesep {#nodesep}

<KeywordFacts ids="attribute:nodesep" />

Az azonos rangú két csúcs közötti legkisebb hely.

```dot sample
digraph {
  nodesep=0.8
  a -> { b; c; d }
}
```

## ranksep {#ranksep}

<KeywordFacts ids="attribute:ranksep type:doubleList" />

A **dot** motorban két rang közötti legkisebb hely, az egyik aljától a másik tetejéig. Adja
hozzá az `equally` szót, hogy minden rang középpontjai között ugyanakkora legyen a távolság,
bármilyen magasak is a csúcsok:

```dot sample
digraph {
  ranksep="0.3 equally"
  a -> b -> c -> d
  b [height=1.2]
}
```

A **twopi** motorban az egyik körtől a következőig mért távolság. Itt listát is írhat, a
számok között `:` jellel. Az első a legbelső körre vonatkozik, az utolsó pedig minden
utána következőre:

```dot sample engine=twopi
graph {
  ranksep="0.8:1.6"
  root=r
  r -- a -- x
  r -- b -- y
  r -- c -- z
}
```

A dot a listának csak az első számát veszi.

## pad {#pad}

<KeywordFacts ids="attribute:pad" />

Az üres hely a rajz körül. Két számnál, mint az `"1,0.2"` értékben, az első a bal és a jobb
oldalra, a második a felső és az alsó részre vonatkozik.

```dot sample
digraph {
  pad=0.5; bgcolor=lightyellow
  a -> b
}
```

A gráf `margin` attribútuma is ad helyet, de az a háttéren kívül marad.
