---
description: Knopen uit elkaar zetten, of een marge rond de tekening laten
sourceHash: 73d9106631a7be7b948c05350856023a2fe7fe68f4550cb99d6e528d108bef38
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Tussenruimte

Al deze waarden zijn in inches. Een inch is 72 punten, of 96 pixels in een browser.

```dot sample
digraph {
  nodesep=1; ranksep=0.3
  a -> b
  a -> c
}
```

neato, fdp en sfdp hebben geen tussenruimten om in te stellen. Daar beslist de lengte van de
kanten: zie [Lengte en gewicht van kanten](./edge-length) en
[Overlapping verwijderen](./overlap).

## nodesep {#nodesep}

<KeywordFacts ids="attribute:nodesep" />

De kleinste ruimte tussen twee knopen van dezelfde rang.

```dot sample
digraph {
  nodesep=0.8
  a -> { b; c; d }
}
```

## ranksep {#ranksep}

<KeywordFacts ids="attribute:ranksep type:doubleList" />

In **dot** de kleinste ruimte tussen twee rangen, van de onderkant van de ene tot de
bovenkant van de andere. Voeg het woord `equally` toe om dezelfde afstand tussen de middens
van alle rangen te krijgen, hoe hoog de knopen ook zijn:

```dot sample
digraph {
  ranksep="0.3 equally"
  a -> b -> c -> d
  b [height=1.2]
}
```

In **twopi** is het de afstand van de ene cirkel tot de volgende. Hier kunt u een lijst
schrijven, met `:` tussen de getallen. Het eerste is voor de binnenste cirkel, en het
laatste geldt voor alle die volgen:

```dot sample engine=twopi
graph {
  ranksep="0.8:1.6"
  root=r
  r -- a -- x
  r -- b -- y
  r -- c -- z
}
```

dot neemt alleen het eerste getal van een lijst.

## pad {#pad}

<KeywordFacts ids="attribute:pad" />

De lege ruimte om de tekening. Met twee getallen, zoals in `"1,0.2"`, is het eerste voor
links en rechts, het tweede voor boven en onder.

```dot sample
digraph {
  pad=0.5; bgcolor=lightyellow
  a -> b
}
```

`margin` op de graaf voegt ook ruimte toe, maar die blijft buiten de achtergrond.
