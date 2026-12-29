---
description: Gör en kant längre, kortare eller rakare
sourceHash: 6c9a090e88fee634b5db5ec1dd6b3106a8395e88373dce508a8abc9d1d4889de
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Kanters längd och vikt

dot och motorerna med fjädrar mäter en kant på olika sätt, så var och en har sitt eget
attribut.

```dot sample
digraph {
  a -> b [minlen=2]
  a -> c
}
```

| Du använder | För längden | För dragkraften |
|---|---|---|
| dot | [`minlen`](#minlen), i ranger | [`weight`](#weight) |
| neato, fdp | [`len`](#len), i tum | [`weight`](#weight) |

I de andra motorerna kan du inte ange längden på en kant.

## minlen {#minlen}

<KeywordFacts ids="attribute:minlen" />

Det minsta antalet ranger mellan de två noderna. Med `0` kan de vara på samma rang. En
decimaldel skärs bort: `1.7` är `1`.

```dot sample
digraph {
  a -> b [minlen=3]
  a -> c [minlen=0]
}
```

Det är ett minimum: kanten blir längre om andra kanter trycker isär noderna.

## len {#len}

<KeywordFacts ids="attribute:len" />

Längden som motorn försöker ge kanten, från mitten av den ena noden till mitten av den andra.
Den stämmer sällan exakt, eftersom kanterna drar i varandra.

```dot sample engine=neato
graph {
  a -- b [len=2.5]
  a -- c
  a -- d
}
```

## weight {#weight}

<KeywordFacts ids="attribute:weight" />

Hur viktig kanten är. I **dot** blir en kant med hög vikt kortare och rakare. Här placerar den
`c` rakt under `a`:

```dot sample
digraph {
  a -> b
  a -> c [weight=9]
}
```

I dot måste det vara ett heltal; `0` fungerar också, och betyder att kanten inte spelar någon
roll för layouten.

I **fdp** drar en högre vikt noderna till det avstånd som `len` begär. I **neato** är det så
bara med [`mode=KK`](./neato#mode). I dess andra lägen, och i circo, osage och sfdp, gör
`weight` ingenting.

```dot sample engine=neato
graph {
  mode=KK
  a -- b -- c -- d -- a
  a -- c [len=2, weight=9]
}
```

I **twopi** räknas en kant med `weight=0` inte när motorn letar efter vägen till centrum.

*Delar av den här sidan bygger på
[Graphviz-dokumentationen](https://graphviz.org/docs/attrs/weight/), licensierad under
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
