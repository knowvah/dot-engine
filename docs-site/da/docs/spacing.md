---
description: Spred knuderne, eller lad der være en margen rundt om tegningen
sourceHash: 73d9106631a7be7b948c05350856023a2fe7fe68f4550cb99d6e528d108bef38
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Afstande

Alle disse er i tommer. En tomme er 72 punkter, eller 96 pixel i en browser.

```dot sample
digraph {
  nodesep=1; ranksep=0.3
  a -> b
  a -> c
}
```

neato, fdp og sfdp har ingen afstande at indstille. Dér bestemmer kanternes længde: se
[Kanters længde og vægt](./edge-length) og [Fjerne overlap](./overlap).

## nodesep {#nodesep}

<KeywordFacts ids="attribute:nodesep" />

Den mindste afstand mellem to knuder i samme rang.

```dot sample
digraph {
  nodesep=0.8
  a -> { b; c; d }
}
```

## ranksep {#ranksep}

<KeywordFacts ids="attribute:ranksep type:doubleList" />

I **dot** er det den mindste afstand mellem to range, fra bunden af den ene til toppen af den
anden. Tilføj ordet `equally` for at få den samme afstand mellem midten af alle range, uanset
knudernes højde:

```dot sample
digraph {
  ranksep="0.3 equally"
  a -> b -> c -> d
  b [height=1.2]
}
```

I **twopi** er det afstanden fra en cirkel til den næste. Her kan du skrive en liste med `:`
mellem tallene. Det første gælder den inderste cirkel, og det sidste gælder alle de følgende:

```dot sample engine=twopi
graph {
  ranksep="0.8:1.6"
  root=r
  r -- a -- x
  r -- b -- y
  r -- c -- z
}
```

dot tager kun det første tal i en liste.

## pad {#pad}

<KeywordFacts ids="attribute:pad" />

Den tomme plads omkring tegningen. Med to tal, som i `"1,0.2"`, gælder det første for venstre
og højre, det andet for top og bund.

```dot sample
digraph {
  pad=0.5; bgcolor=lightyellow
  a -> b
}
```

`margin` på grafen tilføjer også plads, men den bliver uden for baggrunden.
