---
sourceHash: 73d9106631a7be7b948c05350856023a2fe7fe68f4550cb99d6e528d108bef38
description: Dreifðu hnútum, eða hafðu spássíu umhverfis teikninguna
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Bil

Öll þessi eru í tommum. Tomma er 72 punktar, eða 96 pixlar í vafra.

```dot sample
digraph {
  nodesep=1; ranksep=0.3
  a -> b
  a -> c
}
```

neato, fdp og sfdp hafa engin bil til að stilla. Þar ræður lengd leggjanna: sjá
[Lengd og vægi leggja](./edge-length) og [Að fjarlægja skörun](./overlap).

## nodesep {#nodesep}

<KeywordFacts ids="attribute:nodesep" />

Minnsta bil milli tveggja hnúta á sama þrepi.

```dot sample
digraph {
  nodesep=0.8
  a -> { b; c; d }
}
```

## ranksep {#ranksep}

<KeywordFacts ids="attribute:ranksep type:doubleList" />

Í **dot**, minnsta bil milli tveggja þrepa, frá neðri brún annars að efri brún hins. Bættu við
orðinu `equally` til að fá sömu fjarlægð milli miðja allra þrepa, hver sem hæð hnútanna er:

```dot sample
digraph {
  ranksep="0.3 equally"
  a -> b -> c -> d
  b [height=1.2]
}
```

Í **twopi** er það fjarlægðin frá einum hring til þess næsta. Hér getur þú skrifað lista, með
`:` milli talnanna. Sú fyrsta er fyrir innsta hringinn, og sú síðasta gildir fyrir alla sem á
eftir koma:

```dot sample engine=twopi
graph {
  ranksep="0.8:1.6"
  root=r
  r -- a -- x
  r -- b -- y
  r -- c -- z
}
```

dot tekur aðeins fyrstu töluna í lista.

## pad {#pad}

<KeywordFacts ids="attribute:pad" />

Auða plássið umhverfis teikninguna. Með tveimur tölum, eins og í `"1,0.2"`, er sú fyrri fyrir
vinstri og hægri, sú seinni fyrir efst og neðst.

```dot sample
digraph {
  pad=0.5; bgcolor=lightyellow
  a -> b
}
```

`margin` á grafinu bætir líka við plássi, en það lendir utan við bakgrunninn.
