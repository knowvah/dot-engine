---
description: Tegn et polygon som ikke har noe navn
sourceHash: 5e20493d72f14be25463fb37ceb0e16b08bd3a2efbae2dccbfcd880552fb3090
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Dine egne polygoner

Hvis ingen av [formene med navn](./shapes) passer, sett `shape=polygon` og si hvor mange
sider du vil ha. Du kan også få det til å helle, gjøre den ene enden smalere eller dreie
det.

```dot sample
graph {
  node [shape=polygon, height=0.8]
  a [sides=9]
  b [sides=6, distortion=0.6]
  c [sides=5, skew=0.5]
}
```

Tre av disse innstillingene, `sides`, `skew` og `distortion`, virker **bare** med
`shape=polygon`. De andre virker med de fleste former.

## sides {#polygon}

<KeywordFacts ids="shape:polygon attribute:sides" />

Antallet sider. Med `0`, `1` eller `2` får du en ellipse.

```dot sample
graph {
  a [shape=polygon, sides=3]
  b [shape=polygon, sides=7]
  c [shape=polygon, sides=10]
}
```

## skew {#skew}

<KeywordFacts ids="attribute:skew" />

Får polygonet til å helle: mot høyre med et positivt tall, mot venstre med et negativt.

```dot sample
graph {
  node [shape=polygon, height=0.8]
  a [skew=0.5]
  b [skew=-0.5]
}
```

## distortion {#distortion}

<KeywordFacts ids="attribute:distortion" />

Gjør den ene enden bredere enn den andre: toppen med et positivt tall, bunnen med et
negativt.

```dot sample
graph {
  node [shape=polygon, height=0.8]
  a [distortion=0.5]
  b [distortion=-0.5]
}
```

## orientation {#orientation}

<KeywordFacts ids="attribute:orientation" />

Dreier en node, i grader, mot klokken. Teksten forblir vannrett. Den gjør ingenting for
`star`, `cylinder`, `plaintext` og records, og heller ikke for en sirkel eller en ellipse.

```dot sample
graph {
  node [shape=house]
  a [orientation=90]
  b [orientation=180]
}
```

På **grafen** gjør det samme navnet noe annet: `orientation=landscape` dreier hele
tegningen 90 grader. Enhver verdi som begynner med en `l`, gjør det.

## regular {#regular}

<KeywordFacts ids="attribute:regular" />

Gjør alle sidene like lange. Noden blir like høy som den er bred.

```dot sample
graph {
  node [shape=polygon, sides=5, height=1]
  a [label="any"]
  b [label="regular", regular=true]
}
```

Med `regular=true` er et rektangel et kvadrat, og en ellipse en sirkel.

## peripheries {#peripheries}

<KeywordFacts ids="attribute:peripheries" />

Antallet omriss. `0` fjerner omrisset.

```dot sample
graph {
  a [shape=box, peripheries=3]
  b [peripheries=2]
  c [peripheries=0]
}
```

En klynge kan ha ett omriss eller ingen; et større tall tegner fortsatt ett. Records har
alltid ett.

*Deler av denne siden er tilpasset fra
[Graphviz-dokumentasjonen](https://graphviz.org/doc/info/shapes.html), lisensiert under
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
